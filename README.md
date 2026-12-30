# Inventory item creator

A small responsive form and one create endpoint for inventory items. The browser checks input for quick feedback, and the service validates every request again before it can reach the MySQL repository.

## Requirements and setup

- Node.js 20 or newer
- A local MySQL server. MySQL Workbench or the MySQL command-line client can run the schema script.

Clone the repository and enter its folder:

```powershell
git clone https://github.com/ianuj4231/woolpack.git
cd woolpack
```

Then run these steps from the project folder:

1. Install dependencies with `npm install`.
2. Apply `sql/schema.sql` to your local MySQL server using either method:
   - **MySQL Workbench:** connect to your local server, open `sql/schema.sql` from this project (`File > Open SQL Script...`), then execute the script with the lightning-bolt button.
   - **PowerShell with the MySQL CLI installed:** from the project folder, run `Get-Content -Raw .\sql\schema.sql | mysql -u root -p`. The `mysql` client must be on `PATH`; `-p` prompts for the password (don’t add a period after it).
3. Create `.env` by running `Copy-Item .env.example .env`, then set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` to your local MySQL settings. The example values are placeholders; keep `.env` private.
4. Start the server with `npm start` and open `http://localhost:3000`.
5. Run endpoint tests with `npm test`.

The configured MySQL user needs access to the `inventory_app` database. The SQL file creates the database and `items` table; it does not create a database user.

## Structure and responsibilities

- `src/dto/ItemCreateDto.js` carries request fields from the controller into the service.
- `src/models/Item.js` represents the saved item, including its database ID.
- `src/schemas/createItemSchema.js` defines input rules. `src/services/ItemService.js` applies the schema, trims the name, and only then calls the repository.
- `src/controllers/ItemController.js` translates HTTP input and service results into responses. `src/routes/itemRoutes.js` exposes the endpoint.
- `src/repositories/ItemRepository.js` performs the parameterized database insert.

The endpoint is `POST /api/items`. It expects JSON with `name` (string, at most 255 characters) and `quantity` (number, positive whole number up to the MySQL `INT UNSIGNED` limit). Valid input returns `201 Created`; invalid input returns `400 Bad Request`.

## SQL table

The complete table definition is in `sql/schema.sql`:

```sql
CREATE TABLE items (
  item_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  item_name VARCHAR(255) NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  CONSTRAINT chk_items_quantity_positive CHECK (quantity > 0)
);
```

The repository uses bound parameters, not string concatenation:

```js
await pool.execute(
  'INSERT INTO items (item_name, quantity) VALUES (?, ?)',
  [name, quantity],
);
```

## Example requests and responses

Valid request:

```http
POST /api/items
Content-Type: application/json

{"name":"  Wool blanket  ","quantity":4}
```

Expected response (`201`):

```json
{
  "message": "Item created successfully.",
  "item": { "id": 1, "name": "Wool blanket", "quantity": 4 }
}
```

Invalid request (zero is not positive):

```http
POST /api/items
Content-Type: application/json

{"name":"Rejected Probe","quantity":0}
```

Expected response (`400`):

```json
{
  "error": {
    "code": "INVALID_ITEM",
    "message": "Please correct the item details and try again.",
    "details": [
      { "field": "quantity", "message": "Quantity must be greater than zero." }
    ]
  }
}
```

On Windows PowerShell, equivalent requests can be sent with `curl.exe`:

```powershell
curl.exe -i -X POST http://localhost:3000/api/items -H "Content-Type: application/json" -d '{"name":"  Wool blanket  ","quantity":4}'
curl.exe -i -X POST http://localhost:3000/api/items -H "Content-Type: application/json" -d '{"name":"Rejected Probe","quantity":0}'
```

## How the invalid request is checked

Run `npm test`. The invalid-input tests use a repository spy and assert its insert list remains empty after each `400` response. This verifies invalid input never reaches the data access layer. To verify against a running local database too, send the invalid request above and run:

```sql
SELECT item_id, item_name, quantity
FROM items
WHERE item_name = 'Rejected Probe';
```

It should return zero rows. The application validates before calling the repository, and the database also has a positive-quantity check constraint.
