---
title: 樣式總覽（style guide）
description: 檢查所有排版元素用的示範文章：標題、段落、行內程式碼、程式碼區塊、表格、提示框、清單、圖片與連結。只在 npm run dev 看得到。
pubDate: 2026-12-10
tags: [雜談與思考]
draft: true
pinned: false
---

這篇是排版檢查用的示範文章，`draft: true`，正式網站不會出現。內文 17px、行高 1.8，中文段落讀起來應該不擠也不鬆。行內程式碼像 `WHERE col = NULL` 要有底色，和內文區分清楚；[一般連結](https://docs.astro.build/) 是磚橘色。

## 標題與段落

h2 上方有 48px 間距、下方一條細線。段落之間保持一致的間距，讓長文章讀起來有節奏。

### 標題裡的 `inline code`

h3 是 20px 粗體，標題裡的行內程式碼也要正常顯示。

## 程式碼區塊

有檔名的程式碼區塊，標題列顯示檔名：

```js title="order.service.js"
// 取得訂單明細，找不到時回傳 null
export async function getOrder(id) {
  const order = await Order.findByPk(id, { include: [OrderItem] });
  if (!order) return null;
  return { ...order.toJSON(), total: calcTotal(order.items), paid: true, retries: 3 };
}
```

沒有檔名時顯示語言名稱：

```sql
-- = NULL 永遠不成立，要用 IS NULL
SELECT a.case_no, a.apply_date, b.dept_name FROM case_main a LEFT JOIN dept b ON a.dept_id = b.dept_id WHERE a.closed_date IS NULL AND a.status = 'OPEN' ORDER BY a.apply_date DESC;
```

```ts
interface ApiResult<T> {
  ok: boolean;
  data?: T;
}
const result: ApiResult<string[]> = { ok: true, data: ['a', 'b'] };
```

```yaml title="docker-compose.yml"
services:
  app:
    image: node:24-trixie
    security_opt:
      - seccomp=unconfined
    environment:
      NODE_ENV: production
```

```bash
docker compose up -d && docker compose logs -f app | grep -i "error"
```

```dockerfile
FROM node:24-trixie
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
CMD ["node", "app.js"]
```

```json
{ "name": "bighm-blog", "private": true, "count": 42, "enabled": false, "parent": null }
```

```html
<button type="button" class="btn btn-primary" disabled>送出</button>
```

```css
.code-block { border: 1px solid var(--border); border-radius: 8px; }
```

```xml
<config><timeout unit="ms">3000</timeout></config>
```

```java
public class OrderService {
    public Optional<Order> find(long id) { return repository.findById(id); }
}
```

```csharp
public async Task<Order?> GetAsync(int id) => await _db.Orders.FindAsync(id);
```

```
沒有指定語言的區塊：標題列只有複製按鈕
```

## 表格

| 欄位名稱 | 型別 | 說明 | 範例值 | 備註 |
|---|---|---|---|---|
| case_no | varchar(20) | 案件編號 | A1150001 | 主鍵 |
| apply_date | date | 申請日期 | 2026-12-10 | |
| closed_date | date | 結案日期 | NULL | 未結案時為 NULL，查詢要用 `IS NULL` |

## 提示框

> [!AI]
> 我追問「是忽略還是視為 NULL？」，AI 就順著我的話改口，前後兩個答案互相矛盾。
>
> 第二段：提示框裡可以有多個段落，也可以有 `inline code`。

> [!NOTE]
> 補充說明：Oracle 把空字串視為 NULL，PostgreSQL 不會。

> [!WARNING]
> 正式區主機 Docker 版本過舊，`security_opt` 的 `seccomp=unconfined` 不可移除。

> 這是一般引用：左右縮排、次要文字色，沒有提示框的樣式。

## 清單

- 無序清單第一項
- 第二項，裡面有 `code`
  - 巢狀第一項
  - 巢狀第二項
- 第三項

1. 有序清單第一步
2. 第二步
3. 第三步

## 圖片

![示範圖片](./style-guide-sample.svg)

結束。
