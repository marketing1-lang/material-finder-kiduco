# Quy trình bổ sung dữ liệu

```text
Tài liệu nguồn
    ↓
database/_incoming
    ↓
Đối chiếu template + schema + registry
    ↓
database/catalogs/<group>/<category>/products.json
    ↓
node tools/validators/validate-database.js
    ↓
Sẵn sàng cho quy trình build về sau
```

- Một bản ghi chưa rõ nguồn hoặc thông số giữ ở `_incoming`.
- Chỉ nhập đúng dữ kiện xuất hiện trong tài liệu nguồn.
- Nếu catalogue mâu thuẫn, giữ cả hai dẫn chứng và đánh dấu `needs-review`.
- Không ghép nhiệt độ tối đa và áp suất tối đa thành một điểm vận hành nếu tài liệu không cho phép.

