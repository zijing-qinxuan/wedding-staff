#!/usr/bin/env python3
"""Export the confirmed guests in 賓客名單 to the public seating JSON."""

import argparse
import json
import re
import sys
import tempfile
import unicodedata
from pathlib import Path, PurePosixPath
from xml.etree import ElementTree as ET
from zipfile import BadZipFile, ZipFile

MAIN = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
REL = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"
PACKAGE = "{http://schemas.openxmlformats.org/package/2006/relationships}"
HEADERS = {"姓名": "name", "別名": "alias", "桌次": "table", "攜眷": "companions", "出席": "status"}
CONFIRMED = {"確認", "確認出席", "已確認"}
EXCLUDED = {"", "未確認", "待確認", "待定", "未定", "取消", "不出席", "未出席", "拒絕"}
CONTACT = re.compile(r"[^\s@]+@[^\s@]+\.[a-z]{2,}|(?<!\d)(?:\d[\s()-]*){8,}", re.I)


def normalized(text):
    return unicodedata.normalize("NFKC", text).strip()


def xml(book, name):
    member = book.getinfo(name)
    if member.file_size > 12_000_000:
        raise ValueError("Excel 內的工作表過大。")
    source = book.read(member)
    if re.search(rb"<!\s*(?:DOCTYPE|ENTITY)", source, re.I):
        raise ValueError("Excel 內的 XML 格式不受支援。")
    return ET.fromstring(source)


def worksheet(book):
    document = xml(book, "xl/workbook.xml")
    sheet = next(
        (node for node in document.findall(f"{MAIN}sheets/{MAIN}sheet") if node.get("name") == "賓客名單"),
        None,
    )
    if sheet is None:
        raise ValueError("找不到「賓客名單」工作表。")
    relationship_id = sheet.get(REL + "id")
    relationships = xml(book, "xl/_rels/workbook.xml.rels")
    target = next(
        (node.get("Target") for node in relationships.findall(PACKAGE + "Relationship")
         if node.get("Id") == relationship_id and node.get("TargetMode") != "External"),
        None,
    )
    if not target:
        raise ValueError("找不到對應的工作表內容。")
    part = PurePosixPath(target.lstrip("/")) if target.startswith("/") else PurePosixPath("xl") / target
    if part.parts[:2] != ("xl", "worksheets") or ".." in part.parts or part.suffix != ".xml":
        raise ValueError("工作表位置格式不受支援。")
    return xml(book, part.as_posix())


def rich_text(node):
    if node is None:
        return ""
    return "".join(
        child.text or ""
        for tag in (MAIN + "t", MAIN + "r/" + MAIN + "t")
        for child in node.findall(tag)
    )


def read_rows(book):
    sheet = worksheet(book)
    strings = []
    if "xl/sharedStrings.xml" in book.namelist():
        strings = [rich_text(node) for node in xml(book, "xl/sharedStrings.xml").findall(MAIN + "si")]

    def content(cell):
        kind = cell.get("t")
        value = cell.findtext(MAIN + "v", "")
        if kind == "s":
            if not value.isascii() or not value.isdecimal() or int(value) >= len(strings):
                raise ValueError("Excel 共用文字表格式無效。")
            return strings[int(value)]
        if kind == "inlineStr":
            return rich_text(cell.find(MAIN + "is"))
        return value

    rows = sheet.findall(f"{MAIN}sheetData/{MAIN}row")
    if not rows or rows[0].get("r") != "1":
        raise ValueError("「賓客名單」首列須包含欄位名稱。")
    columns = {}
    for cell in rows[0].findall(MAIN + "c"):
        key = HEADERS.get(normalized(content(cell)))
        if key:
            if key in columns.values():
                raise ValueError("「賓客名單」有重複的必要欄位。")
            columns[re.match(r"[A-Z]+", cell.get("r", "")).group()] = key
    if len(columns) != len(HEADERS):
        raise ValueError("首列須有姓名、別名、桌次、攜眷及出席。")

    for row in rows[1:]:
        values = {}
        invalid = set()
        for cell in row.findall(MAIN + "c"):
            match = re.match(r"[A-Z]+", cell.get("r", ""))
            if not match or match[0] not in columns:
                continue
            key = columns[match[0]]
            if cell.get("t") == "e" or cell.find(MAIN + "f") is not None:
                invalid.add(key)
            values[key] = content(cell).strip()
        if any(values.values()) or invalid:
            yield int(row.get("r")), values, invalid


def extract(path):
    guests = []
    issues = []
    names = {}
    excluded = 0
    with ZipFile(path) as book:
        for number, row, invalid in read_rows(book):
            status = normalized(row.get("status", ""))
            if "status" in invalid or status not in CONFIRMED | EXCLUDED:
                issues.append(f"第 {number} 列出席狀態無法判斷。")
                continue
            if status not in CONFIRMED:
                excluded += 1
                continue

            name, alias = row.get("name", ""), row.get("alias", "")
            table = re.fullmatch(r"(?:第\s*)?([0-9]{1,4})(?:\s*桌)?", normalized(row.get("table", "")))
            companions = normalized(row.get("companions", ""))

            if invalid:
                issues.append(f"第 {number} 列的必要欄位含公式或 Excel 錯誤，請先改為固定值。")
            elif not name or len(name) > 100 or len(alias) > 100:
                issues.append(f"第 {number} 列姓名或別名格式無效。")
            elif any(CONTACT.search(normalized(value)) for value in (name, alias)):
                issues.append(f"第 {number} 列姓名或別名疑似含聯絡資訊，請先核對。")
            elif table is None or int(table[1]) < 1:
                issues.append(f"第 {number} 列未填有效桌次。")
            elif not re.fullmatch(r"[0-9]{1,2}", companions):
                issues.append(f"第 {number} 列攜眷須填 0 至 99 的整數。")
            else:
                key = " ".join(normalized(name).casefold().split())
                if key in names:
                    issues.append(f"第 {number} 列姓名與第 {names[key]} 列重複。")
                    continue
                names[key] = number
                guests.append({"name": name, "alias": alias, "table": int(table[1]), "companions": int(companions)})
    if issues:
        raise ValueError("\n".join(issues))
    if not guests:
        raise ValueError("沒有可匯出的確認出席賓客。")
    return guests, excluded


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("xlsx", type=Path, help="私人 Excel 檔案")
    parser.add_argument("-o", "--output", type=Path, default=Path(__file__).resolve().parents[1] / "data/seating.json")
    args = parser.parse_args()
    try:
        guests, excluded = extract(args.xlsx)
        args.output.parent.mkdir(parents=True, exist_ok=True)
        lines = ("  " + json.dumps(guest, ensure_ascii=False) for guest in guests)
        output = "[\n" + ",\n".join(lines) + "\n]\n"
        with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=args.output.parent, delete=False) as temporary:
            temp_path = Path(temporary.name)
            temporary.write(output)
        try:
            temp_path.replace(args.output)
        finally:
            temp_path.unlink(missing_ok=True)
    except ValueError as error:
        parser.exit(1, f"{error}\n")
    except (BadZipFile, ET.ParseError, KeyError, AttributeError, TypeError, OSError):
        parser.exit(1, "無法讀取 Excel 或寫入 JSON。請確認檔案是標準 .xlsx，且目的地可寫入。\n")

    companions = sum(guest["companions"] for guest in guests)
    tables = len({guest["table"] for guest in guests})
    print(f"確認出席 {len(guests)} 筆，{tables} 桌，同行 {companions} 人，合計 {len(guests) + companions} 人。"
          f"排除未確認出席 {excluded} 筆。")


if __name__ == "__main__":
    sys.exit(main())
