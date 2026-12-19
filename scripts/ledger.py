#!/usr/bin/env python
"""Read-only queries over a chiplet_tuner design_ledger.sqlite.

The DSH plugin runs this helper with the project's Python because the Host
process cannot assume a usable SQLite binding. Output is one JSON object on
stdout; failures go to stderr and exit non-zero.
"""

from __future__ import annotations

import argparse
import json
import os
import sqlite3
import sys


def fmt_sci(value):
    if isinstance(value, (int, float)):
        return f"{value:.3e}"
    return None


def parse_json(text):
    if not isinstance(text, str) or not text:
        return None
    try:
        return json.loads(text)
    except Exception:
        return None


def hardware_summary(hardware_json):
    hardware = parse_json(hardware_json)
    if not isinstance(hardware, dict):
        return None
    chiplets = hardware.get("chiplets")
    if not isinstance(chiplets, list):
        chiplets = []
    types = []
    compute_units = []
    buffers = []
    for chiplet in chiplets:
        if not isinstance(chiplet, dict):
            continue
        kind = chiplet.get("type")
        if isinstance(kind, str) and kind not in types:
            types.append(kind)
        cu = chiplet.get("compute_units")
        if isinstance(cu, (int, float)):
            compute_units.append(int(cu))
        buf = chiplet.get("buffer_size")
        if isinstance(buf, (int, float)):
            buffers.append(int(buf))
    return {
        "num_chiplets": hardware.get("num_chiplets") or len(chiplets) or None,
        "chip_x": hardware.get("chip_x"),
        "chip_y": hardware.get("chip_y"),
        "types": types,
        "compute_units": sorted(set(compute_units)),
        "buffer_sizes": sorted(set(buffers)),
        "dram_bw": hardware.get("dram_bw"),
        "nop_bw": hardware.get("nop_bw"),
        "micro_batch": hardware.get("micro_batch"),
        "tensor_parall": hardware.get("tensor_parall"),
    }


def metrics_summary(metrics_json):
    metrics = parse_json(metrics_json)
    if not isinstance(metrics, dict):
        return None
    return {
        "latency": metrics.get("latency"),
        "energy": metrics.get("energy"),
        "mc": metrics.get("mc"),
        "edp": metrics.get("edp"),
        "objective": metrics.get("objective") or metrics.get("base_objective"),
        "compute_scale": metrics.get("now_compute_scale"),
        "target_compute_scale": metrics.get("target_compute_scale"),
        "penalty": metrics.get("compute_budget_penalty"),
    }


def columns_of(connection):
    rows = connection.execute("PRAGMA table_info(evaluated_designs)").fetchall()
    return [row[1] for row in rows]


def build_where(connection, args, include_objective=True):
    columns = columns_of(connection)
    clauses = []
    params = []
    if args.errors_only:
        if "error" in columns:
            clauses.append("error IS NOT NULL")
    elif include_objective and "objective" in columns:
        clauses.append("objective IS NOT NULL")
    if args.iteration is not None and "iteration" in columns:
        clauses.append("iteration = ?")
        params.append(args.iteration)
    if args.tool and "tool" in columns:
        clauses.append("tool = ?")
        params.append(args.tool)
    if args.min_objective is not None and "objective" in columns:
        clauses.append("objective >= ?")
        params.append(args.min_objective)
    if args.max_objective is not None and "objective" in columns:
        clauses.append("objective <= ?")
        params.append(args.max_objective)
    if args.fingerprint and "fingerprint" in columns:
        clauses.append("fingerprint = ?")
        params.append(args.fingerprint)
    if args.config_hash and "config_hash" in columns:
        clauses.append("config_hash = ?")
        params.append(args.config_hash)
    where = (" WHERE " + " AND ".join(clauses)) if clauses else ""
    return where, params, columns


def order_clause(columns, order):
    if order == "created_at" and "created_at" in columns:
        return " ORDER BY created_at DESC"
    if order == "iteration" and "iteration" in columns:
        return " ORDER BY iteration DESC, probe DESC"
    if "objective" in columns:
        return " ORDER BY objective IS NULL, objective ASC"
    return " ORDER BY rowid DESC"


def list_mode(connection, args):
    where, params, columns = build_where(connection, args)
    total = connection.execute(
        "SELECT COUNT(*) FROM evaluated_designs" + where, params
    ).fetchone()[0]
    select_columns = [
        column
        for column in (
            "fingerprint",
            "config_hash",
            "objective",
            "iteration",
            "probe",
            "tool",
            "source",
            "label",
            "error",
            "created_at",
        )
        if column in columns
    ]
    sql = (
        "SELECT "
        + ", ".join(select_columns)
        + " FROM evaluated_designs"
        + where
        + order_clause(columns, args.order)
        + " LIMIT ? OFFSET ?"
    )
    rows = connection.execute(sql, params + [args.limit, args.offset]).fetchall()
    result = []
    for row in rows:
        item = {column: row[column] for column in select_columns}
        error = item.get("error")
        if isinstance(error, str) and len(error) > 300:
            item["error"] = error[:300] + "…"
        item["has_error"] = bool(error)
        item["objective_text"] = fmt_sci(item.get("objective"))
        result.append(item)
    return {"mode": "list", "total": total, "offset": args.offset, "rows": result}


def stats_mode(connection, args):
    where, params, columns = build_where(connection, args)
    base_where, base_params, _ = build_where(connection, args, include_objective=False)
    base_sql = "SELECT COUNT(*) FROM evaluated_designs" + base_where
    total = connection.execute(base_sql, base_params).fetchone()[0]
    scored = total
    crashed = 0
    if "objective" in columns:
        join = " AND " if base_where else " WHERE "
        scored = connection.execute(
            base_sql + join + "objective IS NOT NULL", base_params
        ).fetchone()[0]
        crashed = connection.execute(
            base_sql + join + "objective IS NULL", base_params
        ).fetchone()[0]
    best = []
    if "objective" in columns:
        select_columns = [
            column
            for column in ("fingerprint", "config_hash", "objective", "iteration", "probe", "tool", "hardware_json")
            if column in columns
        ]
        rows = connection.execute(
            "SELECT " + ", ".join(select_columns)
            + " FROM evaluated_designs" + where
            + " ORDER BY objective IS NULL, objective ASC LIMIT 8",
            params,
        ).fetchall()
        for row in rows:
            item = {column: row[column] for column in select_columns if column != "hardware_json"}
            item["hardware"] = hardware_summary(row["hardware_json"]) if "hardware_json" in columns else None
            item["objective_text"] = fmt_sci(item.get("objective"))
            best.append(item)
    by_iteration = []
    if "iteration" in columns:
        rows = connection.execute(
            "SELECT iteration, COUNT(*) AS designs,"
            " SUM(CASE WHEN objective IS NOT NULL THEN 1 ELSE 0 END) AS scored,"
            " MIN(objective) AS best_objective"
            " FROM evaluated_designs GROUP BY iteration ORDER BY iteration",
        ).fetchall()
        by_iteration = [
            {
                "iteration": row["iteration"],
                "designs": row["designs"],
                "scored": row["scored"],
                "best_objective": row["best_objective"],
                "best_objective_text": fmt_sci(row["best_objective"]),
            }
            for row in rows
        ]
    hetero = 0
    hetero_total = 0
    if "hardware_json" in columns:
        for (hardware_json,) in connection.execute(
            "SELECT hardware_json FROM evaluated_designs"
        ):
            hardware = parse_json(hardware_json)
            if not isinstance(hardware, dict):
                continue
            chiplets = hardware.get("chiplets")
            if not isinstance(chiplets, list) or not chiplets:
                continue
            hetero_total += 1
            units = {
                chiplet.get("compute_units")
                for chiplet in chiplets
                if isinstance(chiplet, dict)
            }
            if len(units) > 1:
                hetero += 1
    return {
        "mode": "stats",
        "total": total,
        "scored": scored,
        "crashed": crashed,
        "hetero_designs": hetero,
        "hetero_total": hetero_total,
        "hetero_ratio": (hetero / hetero_total) if hetero_total else None,
        "best": best,
        "by_iteration": by_iteration,
    }


def design_mode(connection, args):
    where, params, columns = build_where(connection, args)
    row = connection.execute(
        "SELECT * FROM evaluated_designs" + where + " LIMIT 1", params
    ).fetchone()
    if row is None:
        return None
    item = {column: row[column] for column in columns}
    item["objective_text"] = fmt_sci(item.get("objective"))
    item["hardware"] = parse_json(item.pop("hardware_json", None))
    item["metrics"] = parse_json(item.pop("metrics_json", None))
    detail = parse_json(item.pop("detail_json", None))
    if detail is not None and len(json.dumps(detail, ensure_ascii=False)) > 80_000:
        detail = {"truncated": True}
    item["detail"] = detail
    if isinstance(item.get("error"), str) and len(item["error"]) > 2000:
        item["error"] = item["error"][:2000] + "…"
    return {"mode": "design", "design": item}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--db", required=True)
    parser.add_argument("--mode", default="list", choices=["list", "stats", "design"])
    parser.add_argument("--limit", type=int, default=100)
    parser.add_argument("--offset", type=int, default=0)
    parser.add_argument("--order", default="objective", choices=["objective", "created_at", "iteration"])
    parser.add_argument("--iteration", type=int)
    parser.add_argument("--tool")
    parser.add_argument("--min-objective", type=float)
    parser.add_argument("--max-objective", type=float)
    parser.add_argument("--errors-only", action="store_true")
    parser.add_argument("--fingerprint")
    parser.add_argument("--config-hash")
    args = parser.parse_args()

    if not os.path.isfile(args.db):
        raise SystemExit("ledger not found: " + args.db)

    connection = sqlite3.connect("file:" + args.db + "?mode=ro", uri=True)
    connection.row_factory = sqlite3.Row
    try:
        if args.mode == "stats":
            result = stats_mode(connection, args)
        elif args.mode == "design":
            result = design_mode(connection, args)
        else:
            result = list_mode(connection, args)
    finally:
        connection.close()
    json.dump(result, sys.stdout, ensure_ascii=False)
    sys.stdout.write("\n")


if __name__ == "__main__":
    try:
        main()
    except SystemExit:
        raise
    except Exception as error:  # pragma: no cover - reported to the Host
        sys.stderr.write(f"ledger query failed: {error}\n")
        raise SystemExit(1)
