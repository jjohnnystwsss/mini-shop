from __future__ import annotations

import argparse
import json
import sqlite3
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse


ROOT = Path(__file__).resolve().parent
DB_PATH = ROOT / "data" / "shop.db"


SEED_PRODUCTS = [
    {
        "name": "Contour Lamp",
        "tag": "New Arrival",
        "media_label": "Soft Glow",
        "material": "Brushed Alloy",
        "category": "living",
        "rating": 4.9,
        "price": 2680,
        "compare_at_price": 3280,
        "image": "./assets/contour-lamp.svg",
        "description": "暖白光桌燈，適合夜讀、工作與安靜角落。",
        "long_description": "Contour Lamp 以低彩度金屬燈罩和柔和暖光打造出安靜的桌邊氛圍，適合夜讀、書寫和小空間工作台。",
        "specs": ["霧面鋁材燈罩", "2700K 暖白光", "1.8m 編織電線"],
        "keywords": ["桌燈", "夜讀", "氛圍"],
        "background": "linear-gradient(160deg, rgba(250,240,229,1) 0%, rgba(213,156,128,1) 100%)",
        "stock": 12,
    },
    {
        "name": "Fold Mug",
        "tag": "Best Seller",
        "media_label": "Stackable Form",
        "material": "Matte Ceramic",
        "category": "living",
        "rating": 4.8,
        "price": 980,
        "compare_at_price": 1280,
        "image": "./assets/fold-mug.svg",
        "description": "可堆疊陶杯，讓小空間收納更俐落。",
        "long_description": "Fold Mug 以可堆疊輪廓設計減少餐櫃佔用，適合每天使用，也很適合拍攝生活感產品照。",
        "specs": ["250ml 容量", "可堆疊收納", "霧面陶釉"],
        "keywords": ["陶杯", "收納", "餐桌"],
        "background": "linear-gradient(160deg, rgba(234,232,228,1) 0%, rgba(147,126,111,1) 100%)",
        "stock": 18,
    },
    {
        "name": "Canvas Tote",
        "tag": "Limited",
        "media_label": "Daily Carry",
        "material": "Heavy Canvas",
        "category": "carry",
        "rating": 4.7,
        "price": 1280,
        "compare_at_price": 1580,
        "image": "./assets/canvas-tote.svg",
        "description": "厚磅帆布提袋，適合通勤與週末採買。",
        "long_description": "Canvas Tote 採用挺版帆布與低彩度提把，既能日常通勤，也適合週末市集與書店散步。",
        "specs": ["厚磅帆布", "內層口袋", "肩背與手提雙用"],
        "keywords": ["提袋", "通勤", "外出"],
        "background": "linear-gradient(160deg, rgba(241,227,206,1) 0%, rgba(180,103,62,1) 100%)",
        "stock": 15,
    },
    {
        "name": "Oak Stand",
        "tag": "Studio Pick",
        "media_label": "Desk Lift",
        "material": "Natural Oak",
        "category": "desk",
        "rating": 4.9,
        "price": 1580,
        "compare_at_price": 1980,
        "image": "./assets/oak-stand.svg",
        "description": "實木筆電架，讓桌面角度更舒適俐落。",
        "long_description": "Oak Stand 使用天然木紋與斜角支撐，幫助筆電抬高視線，也讓桌面配置更有層次。",
        "specs": ["天然橡木", "止滑底墊", "適用 13-16 吋筆電"],
        "keywords": ["木質", "筆電架", "桌面"],
        "background": "linear-gradient(160deg, rgba(239,228,215,1) 0%, rgba(127,86,51,1) 100%)",
        "stock": 10,
    },
    {
        "name": "Quiet Tray",
        "tag": "Editor Choice",
        "media_label": "Soft Organizer",
        "material": "Vegan Leather",
        "category": "desk",
        "rating": 4.6,
        "price": 760,
        "compare_at_price": 980,
        "image": "./assets/quiet-tray.svg",
        "description": "皮革感收納托盤，整理耳機、鑰匙與小物。",
        "long_description": "Quiet Tray 是一只適合玄關與桌面的軟質托盤，讓零碎物件有固定位置，視覺更乾淨。",
        "specs": ["皮革感表面", "可折式結構", "適合小物收納"],
        "keywords": ["托盤", "收納", "桌面"],
        "background": "linear-gradient(160deg, rgba(246,236,229,1) 0%, rgba(170,120,88,1) 100%)",
        "stock": 24,
    },
    {
        "name": "Soft Throw",
        "tag": "Restock",
        "media_label": "Warm Texture",
        "material": "Blended Knit",
        "category": "living",
        "rating": 4.8,
        "price": 1880,
        "compare_at_price": 2280,
        "image": "./assets/soft-throw.svg",
        "description": "低彩度織毯，適合沙發、閱讀椅與臥室角落。",
        "long_description": "Soft Throw 以低彩度織紋和柔軟手感為空間增加溫度，適合鋪在沙發邊或閱讀椅上。",
        "specs": ["混紡親膚材質", "雙面織紋", "可機洗"],
        "keywords": ["毛毯", "沙發", "居家"],
        "background": "linear-gradient(160deg, rgba(235,229,225,1) 0%, rgba(125,104,98,1) 100%)",
        "stock": 9,
    },
    {
        "name": "Stone Diffuser",
        "tag": "Calm Air",
        "media_label": "Quiet Aroma",
        "material": "Stone Texture",
        "category": "living",
        "rating": 4.7,
        "price": 1480,
        "compare_at_price": 1780,
        "image": "./assets/stone-diffuser.svg",
        "description": "石紋香氛擴香器，讓空間氣味更輕更安靜。",
        "long_description": "Stone Diffuser 用霧面石紋語言融入客廳與臥室，低調地為空間加入乾淨的香氣層次。",
        "specs": ["超音波擴香", "低噪運作", "霧面石紋外殼"],
        "keywords": ["香氛", "石材", "居家"],
        "background": "linear-gradient(160deg, rgba(232,229,224,1) 0%, rgba(136,133,126,1) 100%)",
        "stock": 14,
    },
    {
        "name": "Frame Shelf",
        "tag": "New Shelf",
        "media_label": "Layered Desk",
        "material": "Powder Coated Steel",
        "category": "desk",
        "rating": 4.8,
        "price": 2180,
        "compare_at_price": 2580,
        "image": "./assets/frame-shelf.svg",
        "description": "極簡桌上層架，替螢幕與文具整理出秩序。",
        "long_description": "Frame Shelf 讓桌面分出上下兩層視覺節奏，適合把日常工具、書籍與香氛放進固定位置。",
        "specs": ["粉體烤漆支架", "天然木板", "桌上型配置"],
        "keywords": ["層架", "收納", "木質"],
        "background": "linear-gradient(160deg, rgba(238,233,226,1) 0%, rgba(162,143,126,1) 100%)",
        "stock": 7,
    },
    {
        "name": "Travel Flask",
        "tag": "Daily Carry",
        "media_label": "Carry Companion",
        "material": "Vacuum Stainless",
        "category": "carry",
        "rating": 4.6,
        "price": 1120,
        "compare_at_price": 1380,
        "image": "./assets/travel-flask.svg",
        "description": "霧面隨行保溫瓶，適合通勤包與日常步行。",
        "long_description": "Travel Flask 以安靜的輪廓和低彩度塗裝呈現，放進包裡不會過於搶眼，卻很好搭。",
        "specs": ["420ml 容量", "雙層真空", "止漏瓶蓋"],
        "keywords": ["保溫瓶", "外出", "隨行"],
        "background": "linear-gradient(160deg, rgba(236,233,229,1) 0%, rgba(127,121,116,1) 100%)",
        "stock": 20,
    },
]


def db_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = db_conn()
    cur = conn.cursor()
    cur.executescript(
        """
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            tag TEXT NOT NULL,
            media_label TEXT NOT NULL,
            material TEXT NOT NULL,
            category TEXT NOT NULL,
            rating REAL NOT NULL,
            price INTEGER NOT NULL,
            compare_at_price INTEGER NOT NULL,
            image TEXT NOT NULL,
            description TEXT NOT NULL,
            long_description TEXT NOT NULL,
            specs_json TEXT NOT NULL,
            keywords_json TEXT NOT NULL,
            background TEXT NOT NULL,
            stock INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_name TEXT NOT NULL,
            email TEXT NOT NULL,
            address TEXT NOT NULL,
            phone TEXT NOT NULL,
            payment_method TEXT NOT NULL,
            notes TEXT NOT NULL DEFAULT '',
            subtotal INTEGER NOT NULL,
            shipping INTEGER NOT NULL,
            total INTEGER NOT NULL,
            status TEXT NOT NULL DEFAULT 'new',
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER NOT NULL,
            product_id INTEGER NOT NULL,
            product_name TEXT NOT NULL,
            unit_price INTEGER NOT NULL,
            quantity INTEGER NOT NULL,
            line_total INTEGER NOT NULL,
            FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
        );
        """
    )
    cur.execute("SELECT COUNT(*) AS count FROM products")
    if cur.fetchone()["count"] == 0:
        for product in SEED_PRODUCTS:
            cur.execute(
                """
                INSERT INTO products (
                    name, tag, media_label, material, category, rating, price,
                    compare_at_price, image, description, long_description,
                    specs_json, keywords_json, background, stock
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    product["name"],
                    product["tag"],
                    product["media_label"],
                    product["material"],
                    product["category"],
                    product["rating"],
                    product["price"],
                    product["compare_at_price"],
                    product["image"],
                    product["description"],
                    product["long_description"],
                    json.dumps(product["specs"], ensure_ascii=False),
                    json.dumps(product["keywords"], ensure_ascii=False),
                    product["background"],
                    product["stock"],
                ),
            )
    conn.commit()
    conn.close()


def serialize_product(row: sqlite3.Row) -> dict:
    return {
        "id": row["id"],
        "name": row["name"],
        "tag": row["tag"],
        "mediaLabel": row["media_label"],
        "material": row["material"],
        "category": row["category"],
        "rating": row["rating"],
        "price": row["price"],
        "compareAtPrice": row["compare_at_price"],
        "image": row["image"],
        "description": row["description"],
        "longDescription": row["long_description"],
        "specs": json.loads(row["specs_json"]),
        "keywords": json.loads(row["keywords_json"]),
        "background": row["background"],
        "stock": row["stock"],
    }


def serialize_order(row: sqlite3.Row, items: list[dict]) -> dict:
    return {
        "id": row["id"],
        "customerName": row["customer_name"],
        "email": row["email"],
        "address": row["address"],
        "phone": row["phone"],
        "paymentMethod": row["payment_method"],
        "notes": row["notes"],
        "subtotal": row["subtotal"],
        "shipping": row["shipping"],
        "total": row["total"],
        "status": row["status"],
        "createdAt": row["created_at"],
        "items": items,
    }


class StoreHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_json(self, payload: dict | list, status: int = 200) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length) if length else b"{}"
        return json.loads(raw.decode("utf-8"))

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/api/products":
            self.handle_get_products()
            return
        if path.startswith("/api/products/"):
            self.handle_get_product(path)
            return
        if path == "/api/admin/products":
            self.handle_admin_products()
            return
        if path == "/api/admin/orders":
            self.handle_admin_orders()
            return

        if path == "/":
            self.path = "/index.html"
        super().do_GET()

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path == "/api/orders":
            self.handle_create_order()
            return
        if parsed.path == "/api/admin/products":
            self.handle_create_product()
            return
        self.send_error(HTTPStatus.NOT_FOUND)

    def do_PUT(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/admin/products/"):
            self.handle_update_product(parsed.path)
            return
        if parsed.path.startswith("/api/admin/orders/"):
            self.handle_update_order(parsed.path)
            return
        self.send_error(HTTPStatus.NOT_FOUND)

    def handle_get_products(self) -> None:
        conn = db_conn()
        rows = conn.execute("SELECT * FROM products ORDER BY id").fetchall()
        conn.close()
        self.send_json([serialize_product(row) for row in rows])

    def handle_get_product(self, path: str) -> None:
        product_id = int(path.rsplit("/", 1)[-1])
        conn = db_conn()
        row = conn.execute("SELECT * FROM products WHERE id = ?", (product_id,)).fetchone()
        conn.close()
        if not row:
            self.send_json({"error": "Product not found"}, status=404)
            return
        self.send_json(serialize_product(row))

    def handle_admin_products(self) -> None:
        conn = db_conn()
        rows = conn.execute("SELECT * FROM products ORDER BY id").fetchall()
        conn.close()
        self.send_json([serialize_product(row) for row in rows])

    def handle_admin_orders(self) -> None:
        conn = db_conn()
        order_rows = conn.execute("SELECT * FROM orders ORDER BY id DESC").fetchall()
        orders = []
        for row in order_rows:
            item_rows = conn.execute(
                "SELECT * FROM order_items WHERE order_id = ? ORDER BY id", (row["id"],)
            ).fetchall()
            items = [
                {
                    "productId": item["product_id"],
                    "productName": item["product_name"],
                    "unitPrice": item["unit_price"],
                    "quantity": item["quantity"],
                    "lineTotal": item["line_total"],
                }
                for item in item_rows
            ]
            orders.append(serialize_order(row, items))
        conn.close()
        self.send_json(orders)

    def handle_create_order(self) -> None:
        payload = self.read_json()
        items = payload.get("items", [])
        required_fields = ["name", "email", "address", "phone", "payment"]
        if not all(payload.get(field) for field in required_fields) or not items:
            self.send_json({"error": "Missing order fields"}, status=400)
            return

        conn = db_conn()
        cur = conn.cursor()
        order_items = []
        subtotal = 0
        for item in items:
            product = cur.execute(
                "SELECT * FROM products WHERE id = ?", (item.get("productId"),)
            ).fetchone()
            quantity = int(item.get("quantity", 0))
            if not product or quantity <= 0:
                conn.close()
                self.send_json({"error": "Invalid order item"}, status=400)
                return
            if product["stock"] < quantity:
                conn.close()
                self.send_json({"error": f"{product['name']} 庫存不足"}, status=400)
                return
            line_total = product["price"] * quantity
            subtotal += line_total
            order_items.append((product, quantity, line_total))

        shipping = 0 if subtotal >= 3000 else 120
        total = subtotal + shipping
        created_at = datetime.now(timezone.utc).isoformat()
        cur.execute(
            """
            INSERT INTO orders (
                customer_name, email, address, phone, payment_method, notes,
                subtotal, shipping, total, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                payload["name"],
                payload["email"],
                payload["address"],
                payload["phone"],
                payload["payment"],
                payload.get("notes", ""),
                subtotal,
                shipping,
                total,
                created_at,
            ),
        )
        order_id = cur.lastrowid
        for product, quantity, line_total in order_items:
            cur.execute(
                """
                INSERT INTO order_items (
                    order_id, product_id, product_name, unit_price, quantity, line_total
                ) VALUES (?, ?, ?, ?, ?, ?)
                """,
                (
                    order_id,
                    product["id"],
                    product["name"],
                    product["price"],
                    quantity,
                    line_total,
                ),
            )
            cur.execute(
                "UPDATE products SET stock = stock - ? WHERE id = ?",
                (quantity, product["id"]),
            )

        conn.commit()
        conn.close()
        self.send_json(
            {
                "id": order_id,
                "status": "new",
                "subtotal": subtotal,
                "shipping": shipping,
                "total": total,
            },
            status=201,
        )

    def handle_create_product(self) -> None:
        payload = self.read_json()
        conn = db_conn()
        cur = conn.cursor()
        cur.execute(
            """
            INSERT INTO products (
                name, tag, media_label, material, category, rating, price,
                compare_at_price, image, description, long_description,
                specs_json, keywords_json, background, stock
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                payload["name"],
                payload["tag"],
                payload["mediaLabel"],
                payload["material"],
                payload["category"],
                float(payload["rating"]),
                int(payload["price"]),
                int(payload["compareAtPrice"]),
                payload["image"],
                payload["description"],
                payload["longDescription"],
                json.dumps(payload.get("specs", []), ensure_ascii=False),
                json.dumps(payload.get("keywords", []), ensure_ascii=False),
                payload["background"],
                int(payload.get("stock", 0)),
            ),
        )
        product_id = cur.lastrowid
        conn.commit()
        row = cur.execute("SELECT * FROM products WHERE id = ?", (product_id,)).fetchone()
        conn.close()
        self.send_json(serialize_product(row), status=201)

    def handle_update_product(self, path: str) -> None:
        product_id = int(path.rsplit("/", 1)[-1])
        payload = self.read_json()
        conn = db_conn()
        cur = conn.cursor()
        cur.execute(
            """
            UPDATE products SET
                name = ?, tag = ?, media_label = ?, material = ?, category = ?, rating = ?,
                price = ?, compare_at_price = ?, image = ?, description = ?, long_description = ?,
                specs_json = ?, keywords_json = ?, background = ?, stock = ?
            WHERE id = ?
            """,
            (
                payload["name"],
                payload["tag"],
                payload["mediaLabel"],
                payload["material"],
                payload["category"],
                float(payload["rating"]),
                int(payload["price"]),
                int(payload["compareAtPrice"]),
                payload["image"],
                payload["description"],
                payload["longDescription"],
                json.dumps(payload.get("specs", []), ensure_ascii=False),
                json.dumps(payload.get("keywords", []), ensure_ascii=False),
                payload["background"],
                int(payload.get("stock", 0)),
                product_id,
            ),
        )
        conn.commit()
        row = cur.execute("SELECT * FROM products WHERE id = ?", (product_id,)).fetchone()
        conn.close()
        if not row:
            self.send_json({"error": "Product not found"}, status=404)
            return
        self.send_json(serialize_product(row))

    def handle_update_order(self, path: str) -> None:
        order_id = int(path.rsplit("/", 1)[-1])
        payload = self.read_json()
        conn = db_conn()
        cur = conn.cursor()
        cur.execute("UPDATE orders SET status = ? WHERE id = ?", (payload["status"], order_id))
        conn.commit()
        conn.close()
        self.send_json({"ok": True})


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8001)
    args = parser.parse_args()

    init_db()
    server = ThreadingHTTPServer(("127.0.0.1", args.port), StoreHandler)
    print(f"Serving on http://127.0.0.1:{args.port}")
    server.serve_forever()


if __name__ == "__main__":
    main()
