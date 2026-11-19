(function(root){'use strict';
root.CARDAN_SHAFT_DATA={
  "version": "2026-11-19-database",
  "generated_from": "database/catalogs/industrial/cardan-shaft/products.json",
  "products": [
    {
      "id": "uj-tech-ub-cvj",
      "name": "UJ Tech UB Type CVJ Universal Joint",
      "brand": "UJ Tech",
      "model": "UB",
      "joint_type": "CVJ",
      "product_level": "family",
      "description": "Dòng khớp nối đa năng đồng tốc CVJ của UJ Tech.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "torque": {
        "kind": "td1",
        "range": {
          "min": 588,
          "max": 29100
        }
      },
      "fatigue_torque_nm": {
        "min": 392,
        "max": 15800
      },
      "fatigue_kind": "td2",
      "angle_max_deg": {
        "min": 14,
        "max": 18
      },
      "diameter": {
        "kind": null,
        "range": null
      },
      "bore_diameter_mm": null,
      "max_speed_rpm": null,
      "size_count": 10,
      "size_table": {
        "page": 17,
        "columns": [
          "TD1 Nm",
          "TD2 Nm",
          "β°",
          "La (stroke)",
          "Ldp (min.)"
        ],
        "rows": [
          {
            "size": "UB75",
            "values": {
              "TD1 Nm": "588",
              "TD2 Nm": "392",
              "β°": "14",
              "La (stroke)": "±12",
              "Ldp (min.)": "505"
            }
          },
          {
            "size": "UB95",
            "values": {
              "TD1 Nm": "1,130",
              "TD2 Nm": "637",
              "β°": "14",
              "La (stroke)": "±16",
              "Ldp (min.)": "505"
            }
          },
          {
            "size": "UB100",
            "values": {
              "TD1 Nm": "1420",
              "TD2 Nm": "882",
              "β°": "-",
              "La (stroke)": "-",
              "Ldp (min.)": "-"
            }
          },
          {
            "size": "UB125",
            "values": {
              "TD1 Nm": "2,750",
              "TD2 Nm": "1,470",
              "β°": "16",
              "La (stroke)": "±20",
              "Ldp (min.)": "605"
            }
          },
          {
            "size": "UB150",
            "values": {
              "TD1 Nm": "4,710",
              "TD2 Nm": "2,890",
              "β°": "16",
              "La (stroke)": "±24",
              "Ldp (min.)": "705"
            }
          },
          {
            "size": "UB175",
            "values": {
              "TD1 Nm": "6,720",
              "TD2 Nm": "4,020",
              "β°": "16",
              "La (stroke)": "±27",
              "Ldp (min.)": "805"
            }
          },
          {
            "size": "UB200",
            "values": {
              "TD1 Nm": "11,200",
              "TD2 Nm": "5,880",
              "β°": "16",
              "La (stroke)": "±29",
              "Ldp (min.)": "805"
            }
          },
          {
            "size": "UB225",
            "values": {
              "TD1 Nm": "14,700",
              "TD2 Nm": "7,550",
              "β°": "16",
              "La (stroke)": "±29",
              "Ldp (min.)": "805"
            }
          },
          {
            "size": "UB250",
            "values": {
              "TD1 Nm": "20,700",
              "TD2 Nm": "10,700",
              "β°": "18",
              "La (stroke)": "±30",
              "Ldp (min.)": "805"
            }
          },
          {
            "size": "UB300",
            "values": {
              "TD1 Nm": "29,100",
              "TD2 Nm": "15,800",
              "β°": "18",
              "La (stroke)": "±35",
              "Ldp (min.)": "805"
            }
          }
        ]
      },
      "applications": [],
      "spec": {},
      "image": "assets/cardan-shaft/uj-tech-ub-cvj.webp",
      "sources": [
        {
          "title": "Khớp Nối Cardan UJ Tech | KIDUCO",
          "url": "https://www.kiduco.com.vn/khop-noi-cardan-uj-tech",
          "page": null,
          "notes": ""
        },
        {
          "title": "UJ TECH Catalogue",
          "url": "https://universaljoint.co.kr/pdf/2015_ujtech_catalog.pdf",
          "page": 15,
          "notes": "Mục UB-TYPE. Bảng thông số theo cỡ lấy từ trang PDF 17."
        }
      ],
      "notes": [
        "Ứng dụng theo từng dòng chưa được nguồn công bố riêng; không kế thừa các ngành ứng dụng được giới thiệu ở cấp công ty.",
        "Bảng theo cỡ trích từ catalogue UJ Tech 2015 (trang PDF 17): Tcs = mô-men giới hạn chức năng, Tdw = mô-men mỏi, β = góc lệch tối đa mỗi khớp, Lz = chiều dài nén ngắn nhất, La = hành trình bù, G = khối lượng trục, Gr = khối lượng mỗi 1.000 mm ống. Chỉ lấy các hàng mô-men, góc lệch và hành trình; các kích thước lắp ghép khác xem trực tiếp catalogue."
      ],
      "updated_at": "2026-11-19"
    },
    {
      "id": "uj-tech-up-cross-pin",
      "name": "UJ Tech UP Type Cross-pin Universal Joint",
      "brand": "UJ Tech",
      "model": "UP",
      "joint_type": "cross-pin",
      "product_level": "family",
      "description": "Dòng khớp nối đa năng Cross-pin UP của UJ Tech, có cơ cấu bù chiều dài.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "torque": {
        "kind": null,
        "range": null
      },
      "fatigue_torque_nm": null,
      "fatigue_kind": null,
      "angle_max_deg": null,
      "diameter": {
        "kind": "outer",
        "range": {
          "min": 23,
          "max": 83
        }
      },
      "bore_diameter_mm": {
        "min": 12,
        "max": 50
      },
      "max_speed_rpm": null,
      "size_count": 11,
      "size_table": {
        "page": 15,
        "columns": [
          "d mm",
          "D mm",
          "L mm",
          "La (stroke) mm",
          "B mm",
          "S (spline) -",
          "D1 (tube) mm",
          "E mm",
          "C mm",
          "LC mm",
          "G mm",
          "F mm",
          "H mm"
        ],
        "rows": [
          {
            "size": "UP12",
            "values": {
              "d mm": "12",
              "D mm": "23",
              "L mm": "224",
              "La (stroke) mm": "30",
              "B mm": "100",
              "S (spline) -": "15-m1",
              "D1 (tube) mm": "23x3.4",
              "E mm": "40",
              "C mm": "67",
              "LC mm": "52",
              "G mm": "75",
              "F mm": "20",
              "H mm": "95"
            }
          },
          {
            "size": "UP14",
            "values": {
              "d mm": "14",
              "D mm": "26",
              "L mm": "238",
              "La (stroke) mm": "30",
              "B mm": "100",
              "S (spline) -": "15-m1",
              "D1 (tube) mm": "24x3.9",
              "E mm": "40",
              "C mm": "67",
              "LC mm": "59",
              "G mm": "75",
              "F mm": "20",
              "H mm": "95"
            }
          },
          {
            "size": "UP16",
            "values": {
              "d mm": "16",
              "D mm": "30",
              "L mm": "348",
              "La (stroke) mm": "100",
              "B mm": "180",
              "S (spline) -": "22-m1",
              "D1 (tube) mm": "31x3.25",
              "E mm": "50",
              "C mm": "80",
              "LC mm": "74",
              "G mm": "180",
              "F mm": "20",
              "H mm": "200"
            }
          },
          {
            "size": "UP18",
            "values": {
              "d mm": "18",
              "D mm": "32",
              "L mm": "362",
              "La (stroke) mm": "100",
              "B mm": "180",
              "S (spline) -": "22-m1",
              "D1 (tube) mm": "33x4.25",
              "E mm": "50",
              "C mm": "80",
              "LC mm": "81",
              "G mm": "180",
              "F mm": "20",
              "H mm": "200"
            }
          },
          {
            "size": "UP20",
            "values": {
              "d mm": "20",
              "D mm": "36",
              "L mm": "454",
              "La (stroke) mm": "100",
              "B mm": "260",
              "S (spline) -": "22-m1",
              "D1 (tube) mm": "36x5.75",
              "E mm": "50",
              "C mm": "80",
              "LC mm": "87",
              "G mm": "180",
              "F mm": "20",
              "H mm": "200"
            }
          },
          {
            "size": "UP25",
            "values": {
              "d mm": "25",
              "D mm": "44",
              "L mm": "501",
              "La (stroke) mm": "100",
              "B mm": "263",
              "S (spline) -": "30x25-6",
              "D1 (tube) mm": "44x6.5",
              "E mm": "50",
              "C mm": "80",
              "LC mm": "105",
              "G mm": "200",
              "F mm": "28",
              "H mm": "228"
            }
          },
          {
            "size": "UP30",
            "values": {
              "d mm": "30",
              "D mm": "49",
              "L mm": "535",
              "La (stroke) mm": "100",
              "B mm": "263",
              "S (spline) -": "30x25-6",
              "D1 (tube) mm": "49x7",
              "E mm": "50",
              "C mm": "80",
              "LC mm": "122",
              "G mm": "200",
              "F mm": "28",
              "H mm": "228"
            }
          },
          {
            "size": "UP35",
            "values": {
              "d mm": "35",
              "D mm": "59",
              "L mm": "572",
              "La (stroke) mm": "100",
              "B mm": "263",
              "S (spline) -": "38x32-6",
              "D1 (tube) mm": "59x8",
              "E mm": "60",
              "C mm": "90",
              "LC mm": "140",
              "G mm": "200",
              "F mm": "29",
              "H mm": "229"
            }
          },
          {
            "size": "UP40",
            "values": {
              "d mm": "40",
              "D mm": "67",
              "L mm": "632",
              "La (stroke) mm": "100",
              "B mm": "280",
              "S (spline) -": "42-m2",
              "D1 (tube) mm": "67x9",
              "E mm": "80",
              "C mm": "120",
              "LC mm": "157",
              "G mm": "200",
              "F mm": "38",
              "H mm": "238"
            }
          },
          {
            "size": "UP45",
            "values": {
              "d mm": "45",
              "D mm": "75",
              "L mm": "652",
              "La (stroke) mm": "100",
              "B mm": "260",
              "S (spline) -": "45x41-8",
              "D1 (tube) mm": "75x6.35",
              "E mm": "80",
              "C mm": "120",
              "LC mm": "176",
              "G mm": "200",
              "F mm": "40",
              "H mm": "240"
            }
          },
          {
            "size": "UP50",
            "values": {
              "d mm": "50",
              "D mm": "83",
              "L mm": "702",
              "La (stroke) mm": "100",
              "B mm": "280",
              "S (spline) -": "60x52-8",
              "D1 (tube) mm": "83x8",
              "E mm": "80",
              "C mm": "120",
              "LC mm": "191",
              "G mm": "200(280)",
              "F mm": "40",
              "H mm": "320"
            }
          }
        ]
      },
      "applications": [],
      "spec": {
        "length_compensation": true
      },
      "image": "assets/cardan-shaft/uj-tech-up-cross-pin.webp",
      "sources": [
        {
          "title": "Khớp Nối Cardan UJ Tech | KIDUCO",
          "url": "https://www.kiduco.com.vn/khop-noi-cardan-uj-tech",
          "page": null,
          "notes": ""
        },
        {
          "title": "UJ TECH Catalogue",
          "url": "https://universaljoint.co.kr/pdf/2015_ujtech_catalog.pdf",
          "page": 14,
          "notes": "Mục UP-TYPE; L là chiều dài nén đặt hàng, La là hành trình bù theo cỡ. Bảng thông số theo cỡ lấy từ trang PDF 15."
        }
      ],
      "notes": [
        "Ứng dụng theo từng dòng chưa được nguồn công bố riêng; không kế thừa các ngành ứng dụng được giới thiệu ở cấp công ty.",
        "Bảng theo cỡ trích từ catalogue UJ Tech 2015 (trang PDF 15): Tcs = mô-men giới hạn chức năng, Tdw = mô-men mỏi, β = góc lệch tối đa mỗi khớp, Lz = chiều dài nén ngắn nhất, La = hành trình bù, G = khối lượng trục, Gr = khối lượng mỗi 1.000 mm ống. Không đưa các hàng J, Coil spring vào vì bảng gốc có ô gộp / hai giá trị một ô, dễ đọc sai cỡ."
      ],
      "updated_at": "2026-11-19"
    },
    {
      "id": "uj-tech-ud-cross-pin",
      "name": "UJ Tech UD Type Cross-pin Universal Joint",
      "brand": "UJ Tech",
      "model": "UD",
      "joint_type": "cross-pin",
      "product_level": "family",
      "description": "Dòng khớp nối đa năng Cross-pin UD của UJ Tech.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "torque": {
        "kind": "functional-limit",
        "range": {
          "min": 61,
          "max": 4300
        }
      },
      "fatigue_torque_nm": {
        "min": 20,
        "max": 1419
      },
      "fatigue_kind": "fatigue",
      "angle_max_deg": {
        "min": 30,
        "max": 30
      },
      "diameter": {
        "kind": "outer",
        "range": {
          "min": 19,
          "max": 83
        }
      },
      "bore_diameter_mm": {
        "min": 10,
        "max": 50
      },
      "max_speed_rpm": {
        "min": 300,
        "max": 2000
      },
      "size_count": 11,
      "size_table": {
        "page": 14,
        "columns": [
          "Max. Speed min¯¹",
          "Tcs Nm",
          "Tdw Nm",
          "β (angle) °",
          "d mm",
          "D mm",
          "LD mm",
          "A mm",
          "L mm",
          "C mm",
          "E mm",
          "M mm",
          "Ts kg",
          "Weight g"
        ],
        "rows": [
          {
            "size": "UD10",
            "values": {
              "Max. Speed min¯¹": "2,000",
              "Tcs Nm": "61",
              "Tdw Nm": "20",
              "β (angle) °": "30",
              "d mm": "10",
              "D mm": "19",
              "LD mm": "67.5",
              "A mm": "25.5",
              "L mm": "21",
              "C mm": "12",
              "E mm": "6",
              "M mm": "5",
              "Ts kg": "1,300",
              "Weight g": "95"
            }
          },
          {
            "size": "UD12",
            "values": {
              "Max. Speed min¯¹": "1,800",
              "Tcs Nm": "100",
              "Tdw Nm": "33",
              "β (angle) °": "30",
              "d mm": "12",
              "D mm": "23",
              "LD mm": "83",
              "A mm": "31",
              "L mm": "26",
              "C mm": "15",
              "E mm": "7.5",
              "M mm": "5",
              "Ts kg": "2,300",
              "Weight g": "180"
            }
          },
          {
            "size": "UD14",
            "values": {
              "Max. Speed min¯¹": "1,600",
              "Tcs Nm": "140",
              "Tdw Nm": "46",
              "β (angle) °": "30",
              "d mm": "14",
              "D mm": "26",
              "LD mm": "94.5",
              "A mm": "35.5",
              "L mm": "29.5",
              "C mm": "17",
              "E mm": "8.5",
              "M mm": "6",
              "Ts kg": "2,600",
              "Weight g": "250"
            }
          },
          {
            "size": "UD16",
            "values": {
              "Max. Speed min¯¹": "1,400",
              "Tcs Nm": "230",
              "Tdw Nm": "76",
              "β (angle) °": "30",
              "d mm": "16",
              "D mm": "30",
              "LD mm": "117.5",
              "A mm": "43.5",
              "L mm": "37",
              "C mm": "22",
              "E mm": "11",
              "M mm": "6",
              "Ts kg": "3,900",
              "Weight g": "410"
            }
          },
          {
            "size": "UD20",
            "values": {
              "Max. Speed min¯¹": "1,000",
              "Tcs Nm": "390",
              "Tdw Nm": "129",
              "β (angle) °": "30",
              "d mm": "20",
              "D mm": "36",
              "LD mm": "139",
              "A mm": "52",
              "L mm": "43.5",
              "C mm": "25",
              "E mm": "12.5",
              "M mm": "6",
              "Ts kg": "5,200",
              "Weight g": "690"
            }
          },
          {
            "size": "UD25",
            "values": {
              "Max. Speed min¯¹": "800",
              "Tcs Nm": "750",
              "Tdw Nm": "248",
              "β (angle) °": "30",
              "d mm": "25",
              "D mm": "44",
              "LD mm": "168",
              "A mm": "63",
              "L mm": "52.5",
              "C mm": "30",
              "E mm": "15",
              "M mm": "8",
              "Ts kg": "8,100",
              "Weight g": "1,240"
            }
          },
          {
            "size": "UD30",
            "values": {
              "Max. Speed min¯¹": "700",
              "Tcs Nm": "1,100",
              "Tdw Nm": "363",
              "β (angle) °": "30",
              "d mm": "30",
              "D mm": "50",
              "LD mm": "195",
              "A mm": "73",
              "L mm": "61",
              "C mm": "35",
              "E mm": "17.5",
              "M mm": "8",
              "Ts kg": "10,000",
              "Weight g": "1,775"
            }
          },
          {
            "size": "UD35",
            "values": {
              "Max. Speed min¯¹": "600",
              "Tcs Nm": "1,800",
              "Tdw Nm": "594",
              "β (angle) °": "30",
              "d mm": "35",
              "D mm": "59",
              "LD mm": "224",
              "A mm": "83",
              "L mm": "70",
              "C mm": "40",
              "E mm": "20",
              "M mm": "10",
              "Ts kg": "14,000",
              "Weight g": "3,180"
            }
          },
          {
            "size": "UD40",
            "values": {
              "Max. Speed min¯¹": "500",
              "Tcs Nm": "2,700",
              "Tdw Nm": "891",
              "β (angle) °": "30",
              "d mm": "40",
              "D mm": "67",
              "LD mm": "251",
              "A mm": "94",
              "L mm": "78.5",
              "C mm": "45",
              "E mm": "22.5",
              "M mm": "10",
              "Ts kg": "18,000",
              "Weight g": "4,150"
            }
          },
          {
            "size": "UD45",
            "values": {
              "Max. Speed min¯¹": "400",
              "Tcs Nm": "3,500",
              "Tdw Nm": "1,155",
              "β (angle) °": "30",
              "d mm": "45",
              "D mm": "75",
              "LD mm": "282",
              "A mm": "106",
              "L mm": "88",
              "C mm": "50",
              "E mm": "25",
              "M mm": "10",
              "Ts kg": "22,000",
              "Weight g": "6,225"
            }
          },
          {
            "size": "UD50",
            "values": {
              "Max. Speed min¯¹": "300",
              "Tcs Nm": "4,300",
              "Tdw Nm": "1,419",
              "β (angle) °": "30",
              "d mm": "50",
              "D mm": "83",
              "LD mm": "304",
              "A mm": "113",
              "L mm": "95.5",
              "C mm": "55",
              "E mm": "27.5",
              "M mm": "10",
              "Ts kg": "28,000",
              "Weight g": "7,750"
            }
          }
        ]
      },
      "applications": [],
      "spec": {},
      "image": "assets/cardan-shaft/uj-tech-ud-cross-pin.webp",
      "sources": [
        {
          "title": "Khớp Nối Cardan UJ Tech | KIDUCO",
          "url": "https://www.kiduco.com.vn/khop-noi-cardan-uj-tech",
          "page": null,
          "notes": ""
        },
        {
          "title": "UJ TECH Catalogue",
          "url": "https://universaljoint.co.kr/pdf/2015_ujtech_catalog.pdf",
          "page": 13,
          "notes": "Mục UD-TYPE. Bảng thông số theo cỡ lấy từ trang PDF 14."
        }
      ],
      "notes": [
        "Ứng dụng theo từng dòng chưa được nguồn công bố riêng; không kế thừa các ngành ứng dụng được giới thiệu ở cấp công ty.",
        "Bảng theo cỡ trích từ catalogue UJ Tech 2015 (trang PDF 14): Tcs = mô-men giới hạn chức năng, Tdw = mô-men mỏi, β = góc lệch tối đa mỗi khớp, Lz = chiều dài nén ngắn nhất, La = hành trình bù, G = khối lượng trục, Gr = khối lượng mỗi 1.000 mm ống. Không đưa các hàng Allowable conditional, variable, P, K, t vào vì bảng gốc có ô gộp / hai giá trị một ô, dễ đọc sai cỡ."
      ],
      "updated_at": "2026-11-19"
    },
    {
      "id": "uj-tech-uc-cross-pin",
      "name": "UJ Tech UC Type Cross-pin Universal Joint",
      "brand": "UJ Tech",
      "model": "UC",
      "joint_type": "cross-pin",
      "product_level": "family",
      "description": "Dòng khớp nối đa năng Cross-pin UC của UJ Tech.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "torque": {
        "kind": null,
        "range": null
      },
      "fatigue_torque_nm": null,
      "fatigue_kind": null,
      "angle_max_deg": null,
      "diameter": {
        "kind": null,
        "range": null
      },
      "bore_diameter_mm": null,
      "max_speed_rpm": null,
      "size_count": 0,
      "size_table": null,
      "applications": [],
      "spec": {},
      "image": "assets/cardan-shaft/uj-tech-uc-cross-pin.webp",
      "sources": [
        {
          "title": "Khớp Nối Cardan UJ Tech | KIDUCO",
          "url": "https://www.kiduco.com.vn/khop-noi-cardan-uj-tech",
          "page": null,
          "notes": ""
        },
        {
          "title": "UJ TECH Catalogue",
          "url": "https://universaljoint.co.kr/pdf/2015_ujtech_catalog.pdf",
          "page": 12,
          "notes": "Mục UC-TYPE."
        }
      ],
      "notes": [
        "Ứng dụng theo từng dòng chưa được nguồn công bố riêng; không kế thừa các ngành ứng dụng được giới thiệu ở cấp công ty.",
        "Catalogue UC-TYPE (trang PDF 12–13) chia mỗi cỡ thành hai biến thể và bảng kéo sang trang không tiêu đề; chưa trích bảng theo cỡ để tránh ghép sai — tra trực tiếp catalogue."
      ],
      "updated_at": "2026-11-19"
    },
    {
      "id": "uj-tech-ue-bearing",
      "name": "UJ Tech UE Type Bearing Universal Joint",
      "brand": "UJ Tech",
      "model": "UE",
      "joint_type": "bearing",
      "product_level": "family",
      "description": "Dòng khớp nối đa năng Bearing UE của UJ Tech.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "torque": {
        "kind": "functional-limit",
        "range": {
          "min": 150,
          "max": 3800
        }
      },
      "fatigue_torque_nm": {
        "min": 110,
        "max": 1600
      },
      "fatigue_kind": "fatigue",
      "angle_max_deg": {
        "min": 25,
        "max": 25
      },
      "diameter": {
        "kind": "outer",
        "range": {
          "min": 43,
          "max": 114
        }
      },
      "bore_diameter_mm": {
        "min": 20,
        "max": 60
      },
      "max_speed_rpm": null,
      "size_count": 7,
      "size_table": {
        "page": 11,
        "columns": [
          "Tcs Nm",
          "Tdw Nm",
          "β (angle) °",
          "d mm",
          "D mm",
          "LE mm",
          "L mm",
          "C mm",
          "E mm",
          "K mm",
          "t mm",
          "M mm"
        ],
        "rows": [
          {
            "size": "UE20",
            "values": {
              "Tcs Nm": "150",
              "Tdw Nm": "110",
              "β (angle) °": "25",
              "d mm": "20",
              "D mm": "43",
              "LE mm": "86",
              "L mm": "43",
              "C mm": "23",
              "E mm": "11.5",
              "K mm": "6",
              "t mm": "22.8",
              "M mm": "6"
            }
          },
          {
            "size": "UE25",
            "values": {
              "Tcs Nm": "250",
              "Tdw Nm": "150",
              "β (angle) °": "25",
              "d mm": "25",
              "D mm": "54",
              "LE mm": "110",
              "L mm": "55",
              "C mm": "30",
              "E mm": "14",
              "K mm": "8",
              "t mm": "28.3",
              "M mm": "8"
            }
          },
          {
            "size": "UE30",
            "values": {
              "Tcs Nm": "400",
              "Tdw Nm": "240",
              "β (angle) °": "25",
              "d mm": "30",
              "D mm": "62",
              "LE mm": "140",
              "L mm": "70",
              "C mm": "40",
              "E mm": "20",
              "K mm": "8",
              "t mm": "33.3",
              "M mm": "8"
            }
          },
          {
            "size": "UE35",
            "values": {
              "Tcs Nm": "550",
              "Tdw Nm": "400",
              "β (angle) °": "25",
              "d mm": "35",
              "D mm": "69",
              "LE mm": "200",
              "L mm": "100",
              "C mm": "60",
              "E mm": "30",
              "K mm": "10",
              "t mm": "38.3",
              "M mm": "10"
            }
          },
          {
            "size": "UE40",
            "values": {
              "Tcs Nm": "1,100",
              "Tdw Nm": "400",
              "β (angle) °": "25",
              "d mm": "40",
              "D mm": "96",
              "LE mm": "200",
              "L mm": "100",
              "C mm": "60",
              "E mm": "30",
              "K mm": "12",
              "t mm": "43.3",
              "M mm": "12"
            }
          },
          {
            "size": "UE50",
            "values": {
              "Tcs Nm": "1,800",
              "Tdw Nm": "700",
              "β (angle) °": "25",
              "d mm": "50",
              "D mm": "99",
              "LE mm": "270",
              "L mm": "135",
              "C mm": "80",
              "E mm": "40",
              "K mm": "14",
              "t mm": "53.8",
              "M mm": "14"
            }
          },
          {
            "size": "UE60",
            "values": {
              "Tcs Nm": "3,800",
              "Tdw Nm": "1,600",
              "β (angle) °": "25",
              "d mm": "60",
              "D mm": "114",
              "LE mm": "300",
              "L mm": "150",
              "C mm": "84",
              "E mm": "42",
              "K mm": "18",
              "t mm": "64.4",
              "M mm": "16"
            }
          }
        ]
      },
      "applications": [],
      "spec": {},
      "image": "assets/cardan-shaft/uj-tech-ue-bearing.webp",
      "sources": [
        {
          "title": "Khớp Nối Cardan UJ Tech | KIDUCO",
          "url": "https://www.kiduco.com.vn/khop-noi-cardan-uj-tech",
          "page": null,
          "notes": ""
        },
        {
          "title": "UJ TECH Catalogue",
          "url": "https://universaljoint.co.kr/pdf/2015_ujtech_catalog.pdf",
          "page": 11,
          "notes": "Mục UE-TYPE. Bảng thông số theo cỡ lấy từ trang PDF 11."
        }
      ],
      "notes": [
        "Ứng dụng theo từng dòng chưa được nguồn công bố riêng; không kế thừa các ngành ứng dụng được giới thiệu ở cấp công ty.",
        "Bảng theo cỡ trích từ catalogue UJ Tech 2015 (trang PDF 11): Tcs = mô-men giới hạn chức năng, Tdw = mô-men mỏi, β = góc lệch tối đa mỗi khớp, Lz = chiều dài nén ngắn nhất, La = hành trình bù, G = khối lượng trục, Gr = khối lượng mỗi 1.000 mm ống. Không đưa các hàng Bearing vào vì bảng gốc có ô gộp / hai giá trị một ô, dễ đọc sai cỡ."
      ],
      "updated_at": "2026-11-19"
    },
    {
      "id": "uj-tech-uh-bearing",
      "name": "UJ Tech UH Type Bearing Universal Joint",
      "brand": "UJ Tech",
      "model": "UH",
      "joint_type": "bearing",
      "product_level": "family",
      "description": "Dòng khớp nối đa năng Bearing UH của UJ Tech.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "torque": {
        "kind": "functional-limit",
        "range": {
          "min": 190000,
          "max": 2940000
        }
      },
      "fatigue_torque_nm": {
        "min": 65000,
        "max": 1240000
      },
      "fatigue_kind": "fatigue",
      "angle_max_deg": {
        "min": 6,
        "max": 10
      },
      "diameter": {
        "kind": "outer",
        "range": {
          "min": 300,
          "max": 750
        }
      },
      "bore_diameter_mm": null,
      "max_speed_rpm": null,
      "size_count": 11,
      "size_table": {
        "page": 10,
        "columns": [
          "Tcs kNm",
          "Tdw kNm",
          "β (angle) °",
          "D mm",
          "M mm",
          "S (tube) mm",
          "W (spline) -",
          "Lz (min.) mm",
          "La (stroke) mm",
          "G kg",
          "Gr kg",
          "d (max.) mm"
        ],
        "rows": [
          {
            "size": "UH300",
            "values": {
              "Tcs kNm": "190",
              "Tdw kNm": "65",
              "β (angle) °": "10",
              "D mm": "300",
              "M mm": "60",
              "S (tube) mm": "244.5x28",
              "W (spline) -": "185-m5",
              "Lz (min.) mm": "965",
              "La (stroke) mm": "135",
              "G kg": "477",
              "Gr kg": "149",
              "d (max.) mm": "185"
            }
          },
          {
            "size": "UH350",
            "values": {
              "Tcs kNm": "300",
              "Tdw kNm": "110",
              "β (angle) °": "10",
              "D mm": "350",
              "M mm": "70",
              "S (tube) mm": "273x30",
              "W (spline) -": "210-m5",
              "Lz (min.) mm": "1080",
              "La (stroke) mm": "155",
              "G kg": "767",
              "Gr kg": "180",
              "d (max.) mm": "215"
            }
          },
          {
            "size": "UH400",
            "values": {
              "Tcs kNm": "445",
              "Tdw kNm": "170",
              "β (angle) °": "8",
              "D mm": "400",
              "M mm": "80",
              "S (tube) mm": "323.9x36",
              "W (spline) -": "210-m5",
              "Lz (min.) mm": "1220",
              "La (stroke) mm": "175",
              "G kg": "1125",
              "Gr kg": "255.6",
              "d (max.) mm": "250"
            }
          },
          {
            "size": "UH425",
            "values": {
              "Tcs kNm": "536",
              "Tdw kNm": "209",
              "β (angle) °": "8",
              "D mm": "425",
              "M mm": "86",
              "S (tube) mm": "355.6x40",
              "W (spline) -": "210-m5",
              "Lz (min.) mm": "1284",
              "La (stroke) mm": "185",
              "G kg": "1351",
              "Gr kg": "311.3",
              "d (max.) mm": "265"
            }
          },
          {
            "size": "UH450",
            "values": {
              "Tcs kNm": "634",
              "Tdw kNm": "250",
              "β (angle) °": "8",
              "D mm": "450",
              "M mm": "92",
              "S (tube) mm": "406.4x40",
              "W (spline) -": "240-m5",
              "Lz (min.) mm": "1348",
              "La (stroke) mm": "195",
              "G kg": "1627",
              "Gr kg": "361.4",
              "d (max.) mm": "280"
            }
          },
          {
            "size": "UH500",
            "values": {
              "Tcs kNm": "847",
              "Tdw kNm": "347",
              "β (angle) °": "8",
              "D mm": "500",
              "M mm": "107",
              "S (tube) mm": "457x50",
              "W (spline) -": "290-m8",
              "Lz (min.) mm": "1503",
              "La (stroke) mm": "205",
              "G kg": "2227",
              "Gr kg": "501.94",
              "d (max.) mm": "310"
            }
          },
          {
            "size": "UH550",
            "values": {
              "Tcs kNm": "1180",
              "Tdw kNm": "470",
              "β (angle) °": "6",
              "D mm": "550",
              "M mm": "116",
              "S (tube) mm": "Customize",
              "W (spline) -": "Customize",
              "Lz (min.) mm": "1604",
              "La (stroke) mm": "220",
              "G kg": "Customize",
              "Gr kg": "Customize",
              "d (max.) mm": "340"
            }
          },
          {
            "size": "UH600",
            "values": {
              "Tcs kNm": "1500",
              "Tdw kNm": "620",
              "β (angle) °": "6",
              "D mm": "600",
              "M mm": "125",
              "S (tube) mm": "Customize",
              "W (spline) -": "Customize",
              "Lz (min.) mm": "1730",
              "La (stroke) mm": "235",
              "G kg": "Customize",
              "Gr kg": "Customize",
              "d (max.) mm": "375"
            }
          },
          {
            "size": "UH650",
            "values": {
              "Tcs kNm": "1890",
              "Tdw kNm": "786",
              "β (angle) °": "6",
              "D mm": "650",
              "M mm": "136",
              "S (tube) mm": "Customize",
              "W (spline) -": "Customize",
              "Lz (min.) mm": "1849",
              "La (stroke) mm": "250",
              "G kg": "Customize",
              "Gr kg": "Customize",
              "d (max.) mm": "400"
            }
          },
          {
            "size": "UH700",
            "values": {
              "Tcs kNm": "2353",
              "Tdw kNm": "980",
              "β (angle) °": "6",
              "D mm": "700",
              "M mm": "146",
              "S (tube) mm": "Customize",
              "W (spline) -": "Customize",
              "Lz (min.) mm": "1949",
              "La (stroke) mm": "265",
              "G kg": "Customize",
              "Gr kg": "Customize",
              "d (max.) mm": "435"
            }
          },
          {
            "size": "UH750",
            "values": {
              "Tcs kNm": "2940",
              "Tdw kNm": "1240",
              "β (angle) °": "6",
              "D mm": "750",
              "M mm": "155",
              "S (tube) mm": "Customize",
              "W (spline) -": "Customize",
              "Lz (min.) mm": "2090",
              "La (stroke) mm": "290",
              "G kg": "Customize",
              "Gr kg": "Customize",
              "d (max.) mm": "465"
            }
          }
        ]
      },
      "applications": [],
      "spec": {},
      "image": "assets/cardan-shaft/uj-tech-uh-bearing.webp",
      "sources": [
        {
          "title": "Khớp Nối Cardan UJ Tech | KIDUCO",
          "url": "https://www.kiduco.com.vn/khop-noi-cardan-uj-tech",
          "page": null,
          "notes": ""
        },
        {
          "title": "UJ TECH Catalogue",
          "url": "https://universaljoint.co.kr/pdf/2015_ujtech_catalog.pdf",
          "page": 10,
          "notes": "Mục UH-TYPE. Bảng thông số theo cỡ lấy từ trang PDF 10."
        }
      ],
      "notes": [
        "Ứng dụng theo từng dòng chưa được nguồn công bố riêng; không kế thừa các ngành ứng dụng được giới thiệu ở cấp công ty.",
        "Bảng theo cỡ trích từ catalogue UJ Tech 2015 (trang PDF 10): Tcs = mô-men giới hạn chức năng, Tdw = mô-men mỏi, β = góc lệch tối đa mỗi khớp, Lz = chiều dài nén ngắn nhất, La = hành trình bù, G = khối lượng trục, Gr = khối lượng mỗi 1.000 mm ống."
      ],
      "updated_at": "2026-11-19"
    },
    {
      "id": "uj-tech-uk-bearing",
      "name": "UJ Tech UK Type Bearing Universal Joint",
      "brand": "UJ Tech",
      "model": "UK",
      "joint_type": "bearing",
      "product_level": "family",
      "description": "Dòng khớp nối đa năng Bearing UK của UJ Tech.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "torque": {
        "kind": "functional-limit",
        "range": {
          "min": 56000,
          "max": 900000
        }
      },
      "fatigue_torque_nm": {
        "min": 28000,
        "max": 450000
      },
      "fatigue_kind": "fatigue",
      "angle_max_deg": {
        "min": 10,
        "max": 15
      },
      "diameter": {
        "kind": "flange",
        "range": {
          "min": 225,
          "max": 550
        }
      },
      "bore_diameter_mm": null,
      "max_speed_rpm": null,
      "size_count": 9,
      "size_table": {
        "page": 9,
        "columns": [
          "Tcs kNm",
          "Tdw kNm",
          "β (angle) °",
          "A (flange) mm",
          "K (swing dia.) mm",
          "B (pcd) mm",
          "C mm",
          "F mm",
          "G mm",
          "I (qty of holes) -",
          "H mm",
          "M mm",
          "X mm",
          "Y mm",
          "S (tube) mm",
          "W (spline) -",
          "Lz (min.) mm",
          "La (stroke) mm",
          "G kg",
          "Gr kg",
          "d1 (max.) mm",
          "D1 (max.) mm",
          "L1 mm",
          "d2 (max.) mm",
          "L2 mm"
        ],
        "rows": [
          {
            "size": "UK225",
            "values": {
              "Tcs kNm": "56",
              "Tdw kNm": "28",
              "β (angle) °": "15",
              "A (flange) mm": "225",
              "K (swing dia.) mm": "225",
              "B (pcd) mm": "196",
              "C mm": "140",
              "F mm": "5",
              "G mm": "20",
              "I (qty of holes) -": "8",
              "H mm": "17",
              "M mm": "145",
              "X mm": "32",
              "Y mm": "9",
              "S (tube) mm": "152x13.5",
              "W (spline) -": "110-m2.5",
              "Lz (min.) mm": "890",
              "La (stroke) mm": "100",
              "G kg": "129",
              "Gr kg": "46.1",
              "d1 (max.) mm": "105",
              "D1 (max.) mm": "172",
              "L1 mm": "160",
              "d2 (max.) mm": "140",
              "L2 mm": "210"
            }
          },
          {
            "size": "UK250",
            "values": {
              "Tcs kNm": "80",
              "Tdw kNm": "40",
              "β (angle) °": "15",
              "A (flange) mm": "250",
              "K (swing dia.) mm": "250",
              "B (pcd) mm": "218",
              "C mm": "140",
              "F mm": "5",
              "G mm": "25",
              "I (qty of holes) -": "8",
              "H mm": "19",
              "M mm": "165",
              "X mm": "40",
              "Y mm": "12.5",
              "S (tube) mm": "168x14",
              "W (spline) -": "130-m3",
              "Lz (min.) mm": "1010",
              "La (stroke) mm": "135",
              "G kg": "214",
              "Gr kg": "53",
              "d1 (max.) mm": "115",
              "D1 (max.) mm": "191",
              "L1 mm": "175",
              "d2 (max.) mm": "155",
              "L2 mm": "235"
            }
          },
          {
            "size": "UK285",
            "values": {
              "Tcs kNm": "112",
              "Tdw kNm": "56",
              "β (angle) °": "15",
              "A (flange) mm": "285",
              "K (swing dia.) mm": "285",
              "B (pcd) mm": "245",
              "C mm": "175",
              "F mm": "7",
              "G mm": "27",
              "I (qty of holes) -": "8",
              "H mm": "21",
              "M mm": "180",
              "X mm": "40",
              "Y mm": "15",
              "S (tube) mm": "194x16",
              "W (spline) -": "150-m3",
              "Lz (min.) mm": "1090",
              "La (stroke) mm": "135",
              "G kg": "272",
              "Gr kg": "70",
              "d1 (max.) mm": "130",
              "D1 (max.) mm": "215",
              "L1 mm": "200",
              "d2 (max.) mm": "175",
              "L2 mm": "270"
            }
          },
          {
            "size": "UK315",
            "values": {
              "Tcs kNm": "160",
              "Tdw kNm": "80",
              "β (angle) °": "15",
              "A (flange) mm": "315",
              "K (swing dia.) mm": "315",
              "B (pcd) mm": "280",
              "C mm": "175",
              "F mm": "8",
              "G mm": "32",
              "I (qty of holes) -": "10",
              "H mm": "23",
              "M mm": "205",
              "X mm": "40",
              "Y mm": "15",
              "S (tube) mm": "216.3x18.2",
              "W (spline) -": "150-m3",
              "Lz (min.) mm": "1240",
              "La (stroke) mm": "170",
              "G kg": "406",
              "Gr kg": "88.9",
              "d1 (max.) mm": "155",
              "D1 (max.) mm": "248",
              "L1 mm": "235",
              "d2 (max.) mm": "195",
              "L2 mm": "300"
            }
          },
          {
            "size": "UK350",
            "values": {
              "Tcs kNm": "224",
              "Tdw kNm": "112",
              "β (angle) °": "15",
              "A (flange) mm": "350",
              "K (swing dia.) mm": "350",
              "B (pcd) mm": "310",
              "C mm": "220",
              "F mm": "8",
              "G mm": "35",
              "I (qty of holes) -": "10",
              "H mm": "23",
              "M mm": "225",
              "X mm": "50",
              "Y mm": "16",
              "S (tube) mm": "267.4x21.4",
              "W (spline) -": "185-m5",
              "Lz (min.) mm": "1310",
              "La (stroke) mm": "170",
              "G kg": "493",
              "Gr kg": "130",
              "d1 (max.) mm": "170",
              "D1 (max.) mm": "278",
              "L1 mm": "255",
              "d2 (max.) mm": "215",
              "L2 mm": "330"
            }
          },
          {
            "size": "UK390",
            "values": {
              "Tcs kNm": "315",
              "Tdw kNm": "158",
              "β (angle) °": "10",
              "A (flange) mm": "390",
              "K (swing dia.) mm": "390",
              "B (pcd) mm": "345",
              "C mm": "250",
              "F mm": "8",
              "G mm": "40",
              "I (qty of holes) -": "10",
              "H mm": "25",
              "M mm": "215",
              "X mm": "70",
              "Y mm": "18",
              "S (tube) mm": "273x24.5",
              "W (spline) -": "185-m5",
              "Lz (min.) mm": "1430",
              "La (stroke) mm": "170",
              "G kg": "732",
              "Gr kg": "150",
              "d1 (max.) mm": "190",
              "D1 (max.) mm": "309",
              "L1 mm": "285",
              "d2 (max.) mm": "240",
              "L2 mm": "370"
            }
          },
          {
            "size": "UK435",
            "values": {
              "Tcs kNm": "450",
              "Tdw kNm": "225",
              "β (angle) °": "10",
              "A (flange) mm": "435",
              "K (swing dia.) mm": "435",
              "B (pcd) mm": "385",
              "C mm": "280",
              "F mm": "10",
              "G mm": "42",
              "I (qty of holes) -": "16",
              "H mm": "28",
              "M mm": "245",
              "X mm": "80",
              "Y mm": "20",
              "S (tube) mm": "318.5x33.3",
              "W (spline) -": "210-m5",
              "Lz (min.) mm": "1620",
              "La (stroke) mm": "170",
              "G kg": "1055",
              "Gr kg": "234",
              "d1 (max.) mm": "215",
              "D1 (max.) mm": "344",
              "L1 mm": "325",
              "d2 (max.) mm": "270",
              "L2 mm": "405"
            }
          },
          {
            "size": "UK480",
            "values": {
              "Tcs kNm": "630",
              "Tdw kNm": "315",
              "β (angle) °": "10",
              "A (flange) mm": "480",
              "K (swing dia.) mm": "480",
              "B (pcd) mm": "425",
              "C mm": "320",
              "F mm": "12",
              "G mm": "47",
              "I (qty of holes) -": "16",
              "H mm": "31",
              "M mm": "275",
              "X mm": "90",
              "Y mm": "22.5",
              "S (tube) mm": "355.6x35.7",
              "W (spline) -": "210-m5",
              "Lz (min.) mm": "1820",
              "La (stroke) mm": "190",
              "G kg": "1468",
              "Gr kg": "281.6",
              "d1 (max.) mm": "235",
              "D1 (max.) mm": "379",
              "L1 mm": "355",
              "d2 (max.) mm": "300",
              "L2 mm": "450"
            }
          },
          {
            "size": "UK550",
            "values": {
              "Tcs kNm": "900",
              "Tdw kNm": "450",
              "β (angle) °": "10",
              "A (flange) mm": "550",
              "K (swing dia.) mm": "550",
              "B (pcd) mm": "492",
              "C mm": "380",
              "F mm": "12",
              "G mm": "50",
              "I (qty of holes) -": "16",
              "H mm": "31",
              "M mm": "305",
              "X mm": "100",
              "Y mm": "22.5",
              "S (tube) mm": "406.4x40.5",
              "W (spline) -": "240-m5",
              "Lz (min.) mm": "2035",
              "La (stroke) mm": "210",
              "G kg": "2209",
              "Gr kg": "365.4",
              "d1 (max.) mm": "275",
              "D1 (max.) mm": "446",
              "L1 mm": "415",
              "d2 (max.) mm": "340",
              "L2 mm": "510"
            }
          }
        ]
      },
      "applications": [],
      "spec": {},
      "image": "assets/cardan-shaft/uj-tech-uk-bearing.webp",
      "sources": [
        {
          "title": "Khớp Nối Cardan UJ Tech | KIDUCO",
          "url": "https://www.kiduco.com.vn/khop-noi-cardan-uj-tech",
          "page": null,
          "notes": ""
        },
        {
          "title": "UJ TECH Catalogue",
          "url": "https://universaljoint.co.kr/pdf/2015_ujtech_catalog.pdf",
          "page": 8,
          "notes": "Mục UK-TYPE. Bảng thông số theo cỡ lấy từ trang PDF 9."
        }
      ],
      "notes": [
        "Ứng dụng theo từng dòng chưa được nguồn công bố riêng; không kế thừa các ngành ứng dụng được giới thiệu ở cấp công ty.",
        "Bảng theo cỡ trích từ catalogue UJ Tech 2015 (trang PDF 9): Tcs = mô-men giới hạn chức năng, Tdw = mô-men mỏi, β = góc lệch tối đa mỗi khớp, Lz = chiều dài nén ngắn nhất, La = hành trình bù, G = khối lượng trục, Gr = khối lượng mỗi 1.000 mm ống. Không đưa các hàng Bearing vào vì bảng gốc có ô gộp / hai giá trị một ô, dễ đọc sai cỡ."
      ],
      "updated_at": "2026-11-19"
    },
    {
      "id": "uj-tech-ut-bearing",
      "name": "UJ Tech UT Type Bearing Universal Joint",
      "brand": "UJ Tech",
      "model": "UT",
      "joint_type": "bearing",
      "product_level": "family",
      "description": "Dòng khớp nối đa năng Bearing UT của UJ Tech.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "torque": {
        "kind": "functional-limit",
        "range": {
          "min": 2400,
          "max": 320000
        }
      },
      "fatigue_torque_nm": {
        "min": 700,
        "max": 160000
      },
      "fatigue_kind": "fatigue",
      "angle_max_deg": {
        "min": 15,
        "max": 35
      },
      "diameter": {
        "kind": "flange",
        "range": {
          "min": 100,
          "max": 390
        }
      },
      "bore_diameter_mm": null,
      "max_speed_rpm": null,
      "size_count": 11,
      "size_table": {
        "page": 7,
        "columns": [
          "Bearing mm",
          "Tcs kNm",
          "Tdw kNm",
          "β (angle) °",
          "A (flange) mm",
          "K (swing dia.) mm",
          "B (pcd) mm",
          "C mm",
          "F mm",
          "G mm",
          "I (qty of holes) -",
          "H mm",
          "M mm",
          "X mm",
          "Y mm",
          "S (tube) mm",
          "W (spline) -",
          "Lz (min.) mm",
          "La (stroke) mm",
          "G kg",
          "Gr kg",
          "d1 (max.) mm",
          "D1 (max.) mm",
          "L1 mm",
          "d2 (max.) mm",
          "L2 mm"
        ],
        "rows": [
          {
            "size": "UT100",
            "values": {
              "Bearing mm": "Ø32x92(57)",
              "Tcs kNm": "2.4",
              "Tdw kNm": "0.7",
              "β (angle) °": "24",
              "A (flange) mm": "100",
              "K (swing dia.) mm": "98",
              "B (pcd) mm": "84",
              "C mm": "57",
              "F mm": "3",
              "G mm": "10",
              "I (qty of holes) -": "6",
              "H mm": "9",
              "M mm": "62",
              "X mm": "-",
              "Y mm": "-",
              "S (tube) mm": "76.3x3.65",
              "W (spline) -": "33.33-m1.667",
              "Lz (min.) mm": "310",
              "La (stroke) mm": "40",
              "G kg": "6",
              "Gr kg": "6.54",
              "d1 (max.) mm": "40",
              "D1 (max.) mm": "64",
              "L1 mm": "63",
              "d2 (max.) mm": "60",
              "L2 mm": "90"
            }
          },
          {
            "size": "UT120",
            "values": {
              "Bearing mm": "Ø39.68x117",
              "Tcs kNm": "5",
              "Tdw kNm": "1.6",
              "β (angle) °": "35",
              "A (flange) mm": "120",
              "K (swing dia.) mm": "136",
              "B (pcd) mm": "101.5",
              "C mm": "75",
              "F mm": "3",
              "G mm": "10",
              "I (qty of holes) -": "8",
              "H mm": "10",
              "M mm": "72",
              "X mm": "-",
              "Y mm": "-",
              "S (tube) mm": "90x80",
              "W (spline) -": "50-m1.5",
              "Lz (min.) mm": "425",
              "La (stroke) mm": "120",
              "G kg": "16",
              "Gr kg": "10.48",
              "d1 (max.) mm": "50",
              "D1 (max.) mm": "80",
              "L1 mm": "80",
              "d2 (max.) mm": "70",
              "L2 mm": "110"
            }
          },
          {
            "size": "UT150",
            "values": {
              "Bearing mm": "Ø52x133",
              "Tcs kNm": "10",
              "Tdw kNm": "4",
              "β (angle) °": "30",
              "A (flange) mm": "150",
              "K (swing dia.) mm": "158",
              "B (pcd) mm": "130",
              "C mm": "90",
              "F mm": "3",
              "G mm": "12",
              "I (qty of holes) -": "8",
              "H mm": "12",
              "M mm": "90",
              "X mm": "-",
              "Y mm": "-",
              "S (tube) mm": "89.1x7.6",
              "W (spline) -": "65-m2.5",
              "Lz (min.) mm": "590",
              "La (stroke) mm": "120",
              "G kg": "33",
              "Gr kg": "15.3",
              "d1 (max.) mm": "60",
              "D1 (max.) mm": "105",
              "L1 mm": "90",
              "d2 (max.) mm": "90",
              "L2 mm": "140"
            }
          },
          {
            "size": "UT160",
            "values": {
              "Bearing mm": "Ø52x133",
              "Tcs kNm": "10",
              "Tdw kNm": "4",
              "β (angle) °": "30",
              "A (flange) mm": "160",
              "K (swing dia.) mm": "158",
              "B (pcd) mm": "140",
              "C mm": "100",
              "F mm": "4",
              "G mm": "12",
              "I (qty of holes) -": "8",
              "H mm": "12",
              "M mm": "90",
              "X mm": "-",
              "Y mm": "-",
              "S (tube) mm": "89.1x7.6",
              "W (spline) -": "65-m2.5",
              "Lz (min.) mm": "590",
              "La (stroke) mm": "120",
              "G kg": "34",
              "Gr kg": "15.3",
              "d1 (max.) mm": "70",
              "D1 (max.) mm": "110",
              "L1 mm": "110",
              "d2 (max.) mm": "95",
              "L2 mm": "160"
            }
          },
          {
            "size": "UT180",
            "values": {
              "Bearing mm": "Ø57x152",
              "Tcs kNm": "15",
              "Tdw kNm": "6.5",
              "β (angle) °": "30",
              "A (flange) mm": "180",
              "K (swing dia.) mm": "170",
              "B (pcd) mm": "155.5",
              "C mm": "110",
              "F mm": "4",
              "G mm": "14",
              "I (qty of holes) -": "8",
              "H mm": "14",
              "M mm": "100",
              "X mm": "-",
              "Y mm": "-",
              "S (tube) mm": "101.6x8.1",
              "W (spline) -": "75-m2.5",
              "Lz (min.) mm": "630",
              "La (stroke) mm": "120",
              "G kg": "46.5",
              "Gr kg": "18.7",
              "d1 (max.) mm": "80",
              "D1 (max.) mm": "125",
              "L1 mm": "125",
              "d2 (max.) mm": "110",
              "L2 mm": "180"
            }
          },
          {
            "size": "UT225",
            "values": {
              "Bearing mm": "Ø68x166",
              "Tcs kNm": "35",
              "Tdw kNm": "13",
              "β (angle) °": "24",
              "A (flange) mm": "225",
              "K (swing dia.) mm": "198",
              "B (pcd) mm": "196",
              "C mm": "140",
              "F mm": "5",
              "G mm": "20",
              "I (qty of holes) -": "8",
              "H mm": "16.5",
              "M mm": "115",
              "X mm": "-",
              "Y mm": "-",
              "S (tube) mm": "145x10",
              "W (spline) -": "80-m2.5",
              "Lz (min.) mm": "730",
              "La (stroke) mm": "120",
              "G kg": "68.5",
              "Gr kg": "33.3",
              "d1 (max.) mm": "105",
              "D1 (max.) mm": "172",
              "L1 mm": "160",
              "d2 (max.) mm": "140",
              "L2 mm": "210"
            }
          },
          {
            "size": "UT250",
            "values": {
              "Bearing mm": "Ø95x217",
              "Tcs kNm": "80",
              "Tdw kNm": "40",
              "β (angle) °": "15",
              "A (flange) mm": "250",
              "K (swing dia.) mm": "250",
              "B (pcd) mm": "218",
              "C mm": "140",
              "F mm": "6",
              "G mm": "25",
              "I (qty of holes) -": "8",
              "H mm": "19",
              "M mm": "160",
              "X mm": "40",
              "Y mm": "12.5",
              "S (tube) mm": "168x14",
              "W (spline) -": "115-m2.5",
              "Lz (min.) mm": "960",
              "La (stroke) mm": "140",
              "G kg": "172",
              "Gr kg": "53",
              "d1 (max.) mm": "115",
              "D1 (max.) mm": "191",
              "L1 mm": "175",
              "d2 (max.) mm": "155",
              "L2 mm": "235"
            }
          },
          {
            "size": "UT285",
            "values": {
              "Bearing mm": "Ø110x247",
              "Tcs kNm": "120",
              "Tdw kNm": "58",
              "β (angle) °": "15",
              "A (flange) mm": "285",
              "K (swing dia.) mm": "285",
              "B (pcd) mm": "245",
              "C mm": "175",
              "F mm": "6",
              "G mm": "27",
              "I (qty of holes) -": "8",
              "H mm": "21",
              "M mm": "180",
              "X mm": "40",
              "Y mm": "15",
              "S (tube) mm": "194x16",
              "W (spline) -": "150-m3",
              "Lz (min.) mm": "1055",
              "La (stroke) mm": "140",
              "G kg": "263",
              "Gr kg": "70",
              "d1 (max.) mm": "130",
              "D1 (max.) mm": "215",
              "L1 mm": "200",
              "d2 (max.) mm": "175",
              "L2 mm": "270"
            }
          },
          {
            "size": "UT315",
            "values": {
              "Bearing mm": "Ø120x275",
              "Tcs kNm": "160",
              "Tdw kNm": "80",
              "β (angle) °": "15",
              "A (flange) mm": "315",
              "K (swing dia.) mm": "315",
              "B (pcd) mm": "280",
              "C mm": "175",
              "F mm": "7",
              "G mm": "32",
              "I (qty of holes) -": "10",
              "H mm": "23",
              "M mm": "200",
              "X mm": "40",
              "Y mm": "15",
              "S (tube) mm": "216x18.2",
              "W (spline) -": "150-m3",
              "Lz (min.) mm": "1165",
              "La (stroke) mm": "140",
              "G kg": "382",
              "Gr kg": "88.9",
              "d1 (max.) mm": "155",
              "D1 (max.) mm": "248",
              "L1 mm": "235",
              "d2 (max.) mm": "195",
              "L2 mm": "300"
            }
          },
          {
            "size": "UT350",
            "values": {
              "Bearing mm": "Ø135x307",
              "Tcs kNm": "225",
              "Tdw kNm": "110",
              "β (angle) °": "15",
              "A (flange) mm": "350",
              "K (swing dia.) mm": "350",
              "B (pcd) mm": "310",
              "C mm": "220",
              "F mm": "7",
              "G mm": "35",
              "I (qty of holes) -": "10",
              "H mm": "23",
              "M mm": "220",
              "X mm": "50",
              "Y mm": "16",
              "S (tube) mm": "273x19",
              "W (spline) -": "185-m5",
              "Lz (min.) mm": "1270",
              "La (stroke) mm": "150",
              "G kg": "532",
              "Gr kg": "119",
              "d1 (max.) mm": "170",
              "D1 (max.) mm": "278",
              "L1 mm": "255",
              "d2 (max.) mm": "215",
              "L2 mm": "330"
            }
          },
          {
            "size": "UT390",
            "values": {
              "Bearing mm": "Ø160x334",
              "Tcs kNm": "320",
              "Tdw kNm": "160",
              "β (angle) °": "15",
              "A (flange) mm": "390",
              "K (swing dia.) mm": "390",
              "B (pcd) mm": "345",
              "C mm": "250",
              "F mm": "8",
              "G mm": "40",
              "I (qty of holes) -": "10",
              "H mm": "25",
              "M mm": "240",
              "X mm": "70",
              "Y mm": "18",
              "S (tube) mm": "273x36",
              "W (spline) -": "185-m5",
              "Lz (min.) mm": "1420",
              "La (stroke) mm": "170",
              "G kg": "738",
              "Gr kg": "210.4",
              "d1 (max.) mm": "190",
              "D1 (max.) mm": "309",
              "L1 mm": "285",
              "d2 (max.) mm": "240",
              "L2 mm": "370"
            }
          }
        ]
      },
      "applications": [],
      "spec": {},
      "image": "assets/cardan-shaft/uj-tech-ut-bearing.webp",
      "sources": [
        {
          "title": "Khớp Nối Cardan UJ Tech | KIDUCO",
          "url": "https://www.kiduco.com.vn/khop-noi-cardan-uj-tech",
          "page": null,
          "notes": ""
        },
        {
          "title": "UJ TECH Catalogue",
          "url": "https://universaljoint.co.kr/pdf/2015_ujtech_catalog.pdf",
          "page": 6,
          "notes": "Mục UT-TYPE. Bảng thông số theo cỡ lấy từ trang PDF 7."
        }
      ],
      "notes": [
        "Ứng dụng theo từng dòng chưa được nguồn công bố riêng; không kế thừa các ngành ứng dụng được giới thiệu ở cấp công ty.",
        "Bảng theo cỡ trích từ catalogue UJ Tech 2015 (trang PDF 7): Tcs = mô-men giới hạn chức năng, Tdw = mô-men mỏi, β = góc lệch tối đa mỗi khớp, Lz = chiều dài nén ngắn nhất, La = hành trình bù, G = khối lượng trục, Gr = khối lượng mỗi 1.000 mm ống."
      ],
      "updated_at": "2026-11-19"
    },
    {
      "id": "uj-tech-ul-bearing",
      "name": "UJ Tech UL Type Bearing Universal Joint",
      "brand": "UJ Tech",
      "model": "UL",
      "joint_type": "bearing",
      "product_level": "family",
      "description": "Dòng khớp nối đa năng Bearing UL của UJ Tech.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "torque": {
        "kind": "functional-limit",
        "range": {
          "min": 150,
          "max": 15000
        }
      },
      "fatigue_torque_nm": {
        "min": 110,
        "max": 6500
      },
      "fatigue_kind": "fatigue",
      "angle_max_deg": {
        "min": 16,
        "max": 35
      },
      "diameter": {
        "kind": "flange",
        "range": {
          "min": 58,
          "max": 200
        }
      },
      "bore_diameter_mm": null,
      "max_speed_rpm": null,
      "size_count": 11,
      "size_table": {
        "page": 5,
        "columns": [
          "DIN Standard",
          "Bearing mm",
          "Tcs Nm",
          "Tdw Nm",
          "β (angle) °",
          "A (flange) mm",
          "K (swing dia.) mm",
          "B (pcd) mm",
          "C mm",
          "F mm",
          "G mm",
          "I (qty of holes) -",
          "H mm",
          "M mm",
          "S (tube) mm",
          "W (spline) -",
          "Lz (min.) mm",
          "La (stroke) mm",
          "G kg",
          "Gr kg",
          "d1 (max.) mm",
          "D1 (max.) mm",
          "L1 mm",
          "d2 (max.) mm",
          "L2 mm"
        ],
        "rows": [
          {
            "size": "UL58",
            "values": {
              "DIN Standard": "473.10",
              "Bearing mm": "Ø18x47",
              "Tcs Nm": "150",
              "Tdw Nm": "110",
              "β (angle) °": "24",
              "A (flange) mm": "58",
              "K (swing dia.) mm": "62",
              "B (pcd) mm": "47",
              "C mm": "30",
              "F mm": "2.5",
              "G mm": "4",
              "I (qty of holes) -": "4",
              "H mm": "5",
              "M mm": "32",
              "S (tube) mm": "42.7x3.6",
              "W (spline) -": "25-m1.25",
              "Lz (min.) mm": "262",
              "La (stroke) mm": "60",
              "G kg": "2",
              "Gr kg": "3.47",
              "d1 (max.) mm": "20",
              "D1 (max.) mm": "35",
              "L1 mm": "30",
              "d2 (max.) mm": "35",
              "L2 mm": "56"
            }
          },
          {
            "size": "UL65",
            "values": {
              "DIN Standard": "473.20",
              "Bearing mm": "Ø18x47",
              "Tcs Nm": "250",
              "Tdw Nm": "150",
              "β (angle) °": "24",
              "A (flange) mm": "65",
              "K (swing dia.) mm": "62",
              "B (pcd) mm": "52",
              "C mm": "35",
              "F mm": "2.5",
              "G mm": "4",
              "I (qty of holes) -": "4",
              "H mm": "6",
              "M mm": "32",
              "S (tube) mm": "42.7x3.6",
              "W (spline) -": "25-m1.25",
              "Lz (min.) mm": "262",
              "La (stroke) mm": "60",
              "G kg": "2",
              "Gr kg": "3.47",
              "d1 (max.) mm": "25",
              "D1 (max.) mm": "40",
              "L1 mm": "40",
              "d2 (max.) mm": "40",
              "L2 mm": "63"
            }
          },
          {
            "size": "UL75(6h)",
            "values": {
              "DIN Standard": "473.30",
              "Bearing mm": "Ø23.8x61.3",
              "Tcs Nm": "400",
              "Tdw Nm": "300",
              "β (angle) °": "24",
              "A (flange) mm": "75",
              "K (swing dia.) mm": "78",
              "B (pcd) mm": "62",
              "C mm": "42",
              "F mm": "2.5",
              "G mm": "6",
              "I (qty of holes) -": "6",
              "H mm": "6",
              "M mm": "42",
              "S (tube) mm": "55x5",
              "W (spline) -": "30-m1.667",
              "Lz (min.) mm": "319",
              "La (stroke) mm": "100",
              "G kg": "3.7",
              "Gr kg": "6.165",
              "d1 (max.) mm": "30",
              "D1 (max.) mm": "50",
              "L1 mm": "48",
              "d2 (max.) mm": "45",
              "L2 mm": "70"
            }
          },
          {
            "size": "UL75(4h)",
            "values": {
              "DIN Standard": "473.30",
              "Bearing mm": "Ø25x63.8",
              "Tcs Nm": "550",
              "Tdw Nm": "400",
              "β (angle) °": "16",
              "A (flange) mm": "75",
              "K (swing dia.) mm": "78",
              "B (pcd) mm": "62",
              "C mm": "42",
              "F mm": "2.5",
              "G mm": "6.5",
              "I (qty of holes) -": "4",
              "H mm": "6",
              "M mm": "40",
              "S (tube) mm": "50.8x2.4",
              "W (spline) -": "33.33-m1.667",
              "Lz (min.) mm": "295",
              "La (stroke) mm": "50",
              "G kg": "6.16",
              "Gr kg": "2.865",
              "d1 (max.) mm": "30",
              "D1 (max.) mm": "50",
              "L1 mm": "48",
              "d2 (max.) mm": "45",
              "L2 mm": "70"
            }
          },
          {
            "size": "UL90",
            "values": {
              "DIN Standard": "287.00",
              "Bearing mm": "Ø27x81.75",
              "Tcs Nm": "1100",
              "Tdw Nm": "400",
              "β (angle) °": "24",
              "A (flange) mm": "90",
              "K (swing dia.) mm": "96",
              "B (pcd) mm": "74.5",
              "C mm": "47",
              "F mm": "3",
              "G mm": "7",
              "I (qty of holes) -": "4",
              "H mm": "8.5",
              "M mm": "55",
              "S (tube) mm": "60.5x3.65",
              "W (spline) -": "36-m2",
              "Lz (min.) mm": "345",
              "La (stroke) mm": "60",
              "G kg": "5.7",
              "Gr kg": "5.1",
              "d1 (max.) mm": "35",
              "D1 (max.) mm": "55",
              "L1 mm": "55",
              "d2 (max.) mm": "55",
              "L2 mm": "90"
            }
          },
          {
            "size": "UL100",
            "values": {
              "DIN Standard": "287.10",
              "Bearing mm": "Ø27x81.75",
              "Tcs Nm": "1800",
              "Tdw Nm": "700",
              "β (angle) °": "24",
              "A (flange) mm": "100",
              "K (swing dia.) mm": "96",
              "B (pcd) mm": "84",
              "C mm": "57",
              "F mm": "3",
              "G mm": "7",
              "I (qty of holes) -": "6",
              "H mm": "8.5",
              "M mm": "55",
              "S (tube) mm": "60.5x3.65",
              "W (spline) -": "36-m2",
              "Lz (min.) mm": "345",
              "La (stroke) mm": "60",
              "G kg": "5.7",
              "Gr kg": "5.1",
              "d1 (max.) mm": "40",
              "D1 (max.) mm": "64",
              "L1 mm": "63",
              "d2 (max.) mm": "60",
              "L2 mm": "90"
            }
          },
          {
            "size": "UL120",
            "values": {
              "DIN Standard": "287.20",
              "Bearing mm": "Ø35x96.8",
              "Tcs Nm": "2700",
              "Tdw Nm": "1000",
              "β (angle) °": "35",
              "A (flange) mm": "120",
              "K (swing dia.) mm": "116",
              "B (pcd) mm": "101.5",
              "C mm": "75",
              "F mm": "3",
              "G mm": "8",
              "I (qty of holes) -": "8",
              "H mm": "10",
              "M mm": "70",
              "S (tube) mm": "73x5.2",
              "W (spline) -": "42-m2",
              "Lz (min.) mm": "430",
              "La (stroke) mm": "100",
              "G kg": "12",
              "Gr kg": "8.7",
              "d1 (max.) mm": "50",
              "D1 (max.) mm": "80",
              "L1 mm": "80",
              "d2 (max.) mm": "70",
              "L2 mm": "110"
            }
          },
          {
            "size": "UL150",
            "values": {
              "DIN Standard": "587.15",
              "Bearing mm": "Ø42x117.5",
              "Tcs Nm": "5000",
              "Tdw Nm": "1800",
              "β (angle) °": "30",
              "A (flange) mm": "150",
              "K (swing dia.) mm": "138",
              "B (pcd) mm": "130",
              "C mm": "90",
              "F mm": "3",
              "G mm": "10",
              "I (qty of holes) -": "8",
              "H mm": "12",
              "M mm": "72",
              "S (tube) mm": "89.1x7.6",
              "W (spline) -": "50-m1.5",
              "Lz (min.) mm": "480",
              "La (stroke) mm": "120",
              "G kg": "24",
              "Gr kg": "15.3",
              "d1 (max.) mm": "60",
              "D1 (max.) mm": "105",
              "L1 mm": "90",
              "d2 (max.) mm": "90",
              "L2 mm": "140"
            }
          },
          {
            "size": "UL160",
            "values": {
              "DIN Standard": "587.20",
              "Bearing mm": "Ø48x116.5",
              "Tcs Nm": "6500",
              "Tdw Nm": "2700",
              "β (angle) °": "30",
              "A (flange) mm": "160",
              "K (swing dia.) mm": "145",
              "B (pcd) mm": "140",
              "C mm": "100",
              "F mm": "4",
              "G mm": "10",
              "I (qty of holes) -": "8",
              "H mm": "12",
              "M mm": "82",
              "S (tube) mm": "89.1x7.6",
              "W (spline) -": "65-m2.5",
              "Lz (min.) mm": "480",
              "La (stroke) mm": "120",
              "G kg": "26",
              "Gr kg": "15.3",
              "d1 (max.) mm": "70",
              "D1 (max.) mm": "110",
              "L1 mm": "110",
              "d2 (max.) mm": "95",
              "L2 mm": "160"
            }
          },
          {
            "size": "UL180",
            "values": {
              "DIN Standard": "587.30",
              "Bearing mm": "Ø52x133",
              "Tcs Nm": "10000",
              "Tdw Nm": "4000",
              "β (angle) °": "30",
              "A (flange) mm": "180",
              "K (swing dia.) mm": "158",
              "B (pcd) mm": "155.5",
              "C mm": "110",
              "F mm": "4",
              "G mm": "12",
              "I (qty of holes) -": "8",
              "H mm": "14",
              "M mm": "92",
              "S (tube) mm": "89.1x7.6",
              "W (spline) -": "65-m2.5",
              "Lz (min.) mm": "583",
              "La (stroke) mm": "120",
              "G kg": "35",
              "Gr kg": "15.3",
              "d1 (max.) mm": "80",
              "D1 (max.) mm": "125",
              "L1 mm": "125",
              "d2 (max.) mm": "110",
              "L2 mm": "180"
            }
          },
          {
            "size": "UL200",
            "values": {
              "DIN Standard": "587.35",
              "Bearing mm": "Ø57x152",
              "Tcs Nm": "15000",
              "Tdw Nm": "6500",
              "β (angle) °": "30",
              "A (flange) mm": "200",
              "K (swing dia.) mm": "170",
              "B (pcd) mm": "175",
              "C mm": "125",
              "F mm": "5",
              "G mm": "14",
              "I (qty of holes) -": "8",
              "H mm": "14",
              "M mm": "100",
              "S (tube) mm": "101.6x8.1",
              "W (spline) -": "75-m2.5",
              "Lz (min.) mm": "648",
              "La (stroke) mm": "120",
              "G kg": "46.5",
              "Gr kg": "18.68",
              "d1 (max.) mm": "85",
              "D1 (max.) mm": "130",
              "L1 mm": "140",
              "d2 (max.) mm": "120",
              "L2 mm": "180"
            }
          }
        ]
      },
      "applications": [],
      "spec": {},
      "image": "assets/cardan-shaft/uj-tech-ul-bearing.webp",
      "sources": [
        {
          "title": "Khớp Nối Cardan UJ Tech | KIDUCO",
          "url": "https://www.kiduco.com.vn/khop-noi-cardan-uj-tech",
          "page": null,
          "notes": ""
        },
        {
          "title": "UJ TECH Catalogue",
          "url": "https://universaljoint.co.kr/pdf/2015_ujtech_catalog.pdf",
          "page": 4,
          "notes": "Mục UL-TYPE. Bảng thông số theo cỡ lấy từ trang PDF 5."
        }
      ],
      "notes": [
        "Ứng dụng theo từng dòng chưa được nguồn công bố riêng; không kế thừa các ngành ứng dụng được giới thiệu ở cấp công ty.",
        "Bảng theo cỡ trích từ catalogue UJ Tech 2015 (trang PDF 5): Tcs = mô-men giới hạn chức năng, Tdw = mô-men mỏi, β = góc lệch tối đa mỗi khớp, Lz = chiều dài nén ngắn nhất, La = hành trình bù, G = khối lượng trục, Gr = khối lượng mỗi 1.000 mm ống.",
        "UL75(6h) và UL75(4h) dùng chung một số ô gộp trên catalogue (DIN, mặt bích, đường kính quay, lỗ lắp…); giá trị ô gộp được ghi cho cả hai cỡ."
      ],
      "updated_at": "2026-11-19"
    },
    {
      "id": "maud-cardan-general-industrial",
      "name": "MAUD Cardan Shaft for General Industrial",
      "brand": "MAUD",
      "model": "General Industrial",
      "joint_type": "",
      "product_level": "",
      "description": "Trục Cardan công nghiệp dạng SWC, SWP hoặc SWZ, cho phép truyền mô-men giữa các trục không đồng trục và có chuyển vị dọc trục.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "torque": {
        "kind": "nominal",
        "range": {
          "min": 2500,
          "max": 13900000
        }
      },
      "fatigue_torque_nm": null,
      "fatigue_kind": null,
      "angle_max_deg": null,
      "diameter": {
        "kind": "turning",
        "range": {
          "min": 100,
          "max": 1320
        }
      },
      "bore_diameter_mm": null,
      "max_speed_rpm": null,
      "size_count": 0,
      "size_table": null,
      "applications": [
        "Máy cán",
        "Máy giấy",
        "Máy công trình",
        "Thiết bị nâng chuyển",
        "Đầu máy và phương tiện",
        "Truyền động tàu thủy"
      ],
      "spec": {
        "product_family": "SWC/SWP/SWZ",
        "type_codes": [
          "BH",
          "BF",
          "DH",
          "CH",
          "WH",
          "WF",
          "WD"
        ]
      },
      "image": "assets/cardan-shaft/maud-cardan-general-industrial.webp",
      "sources": [
        {
          "title": "MAUD Cardan Shaft for General Industrial",
          "url": "https://shmaode.com/en/product/cross-shaft-universal-joint-90.html",
          "page": null,
          "notes": ""
        }
      ],
      "notes": [
        "Dải thông số là dải chung của dòng, không phải cấu hình đặt hàng cụ thể."
      ],
      "updated_at": "2026-11-19"
    },
    {
      "id": "maud-penetrable-cardan-shaft",
      "name": "MAUD Penetrable Cardan Shaft",
      "brand": "MAUD",
      "model": "Penetrable",
      "joint_type": "",
      "product_level": "",
      "description": "Trục Cardan xuyên dùng cho các máy cán cỡ vừa và nhỏ, kết cấu gọn và truyền động ổn định.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "torque": {
        "kind": "nominal",
        "range": {
          "min": 36000,
          "max": 1120000
        }
      },
      "fatigue_torque_nm": null,
      "fatigue_kind": null,
      "angle_max_deg": {
        "min": null,
        "max": 10
      },
      "diameter": {
        "kind": null,
        "range": null
      },
      "bore_diameter_mm": null,
      "max_speed_rpm": null,
      "size_count": 0,
      "size_table": null,
      "applications": [
        "Máy cán cỡ vừa",
        "Máy cán cỡ nhỏ"
      ],
      "spec": {
        "turning_diameter_range_mm": "φ200/285–φ600/810",
        "stroke": "Theo thiết kế và chế tạo thực tế",
        "type_codes": [
          "SWC-ZG",
          "SWC-FG"
        ]
      },
      "image": "assets/cardan-shaft/maud-penetrable-cardan-shaft.webp",
      "sources": [
        {
          "title": "MAUD Penetrable Cardan Shaft",
          "url": "https://shmaode.com/en/product/cross-shaft-universal-joint-96.html",
          "page": null,
          "notes": ""
        }
      ],
      "notes": [
        "Giữ nguyên cách hãng biểu diễn cặp đường kính quay φ200/285 đến φ600/810."
      ],
      "updated_at": "2026-11-19"
    },
    {
      "id": "maud-cross-rolling-piercing-universal-shaft",
      "name": "MAUD Universal Shaft for Cross Rolling Piercing Machine",
      "brand": "MAUD",
      "model": "Cross Rolling Piercing",
      "joint_type": "",
      "product_level": "engineered-family",
      "description": "Trục vạn năng thiết kế cho truyền động chính của máy cán xuyên chéo và dây chuyền cán ống.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "torque": {
        "kind": null,
        "range": null
      },
      "fatigue_torque_nm": null,
      "fatigue_kind": null,
      "angle_max_deg": null,
      "diameter": {
        "kind": null,
        "range": null
      },
      "bore_diameter_mm": null,
      "max_speed_rpm": null,
      "size_count": 0,
      "size_table": null,
      "applications": [
        "Máy cán xuyên chéo",
        "Dây chuyền cán ống",
        "Máy công nghiệp nặng tương tự"
      ],
      "spec": {
        "design_basis": "Theo yêu cầu thiết bị"
      },
      "image": "assets/cardan-shaft/maud-cross-rolling-piercing-universal-shaft.webp",
      "sources": [
        {
          "title": "MAUD Universal Shaft for Cross Rolling Piercing Machine",
          "url": "https://shmaode.com/en/product/non-standard-customized-products-95.html",
          "page": null,
          "notes": ""
        }
      ],
      "notes": [
        "Trang hãng không công bố bảng số kỹ thuật; cấu hình cần thiết kế theo yêu cầu."
      ],
      "updated_at": "2026-11-19"
    },
    {
      "id": "maina-universal-shaft-standard-series",
      "name": "MAINA Universal Shafts — Standard Series",
      "brand": "MAINA",
      "model": "Standard Series",
      "joint_type": "",
      "product_level": "family",
      "description": "Họ trục vạn năng công nghiệp tiêu chuẩn của MAINA.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "torque": {
        "kind": null,
        "range": null
      },
      "fatigue_torque_nm": null,
      "fatigue_kind": null,
      "angle_max_deg": null,
      "diameter": {
        "kind": "rotation",
        "range": {
          "min": 180,
          "max": 620
        }
      },
      "bore_diameter_mm": null,
      "max_speed_rpm": null,
      "size_count": 0,
      "size_table": null,
      "applications": [
        "Truyền động công nghiệp",
        "Nhà máy cán"
      ],
      "spec": {},
      "image": null,
      "sources": [
        {
          "title": "MAINA Universal Shafts",
          "url": "https://www.maina.it/products/universal-shafts/",
          "page": null,
          "notes": ""
        },
        {
          "title": "MAINA Universal Shafts Catalogue 250G",
          "url": "https://www.maina.it/wp-content/uploads/Maina_Universal_shafts.pdf",
          "page": null,
          "notes": ""
        }
      ],
      "notes": [
        "Một bản ghi đại diện cho họ sản phẩm; catalogue có nhiều series, type và size cần chọn theo tải, tốc độ, góc làm việc và tuổi thọ ổ lăn."
      ],
      "updated_at": "2026-11-19"
    },
    {
      "id": "maina-universal-shaft-tunnel-series",
      "name": "MAINA Universal Shafts — Tunnel Series",
      "brand": "MAINA",
      "model": "Tunnel Series",
      "joint_type": "",
      "product_level": "family",
      "description": "Họ trục vạn năng dạng tunnel của MAINA.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "torque": {
        "kind": null,
        "range": null
      },
      "fatigue_torque_nm": null,
      "fatigue_kind": null,
      "angle_max_deg": null,
      "diameter": {
        "kind": "rotation",
        "range": {
          "min": 180,
          "max": 620
        }
      },
      "bore_diameter_mm": null,
      "max_speed_rpm": null,
      "size_count": 0,
      "size_table": null,
      "applications": [
        "Truyền động công nghiệp",
        "Nhà máy cán"
      ],
      "spec": {},
      "image": null,
      "sources": [
        {
          "title": "MAINA Universal Shafts",
          "url": "https://www.maina.it/products/universal-shafts/",
          "page": null,
          "notes": ""
        },
        {
          "title": "MAINA Universal Shafts Catalogue 250G",
          "url": "https://www.maina.it/wp-content/uploads/Maina_Universal_shafts.pdf",
          "page": null,
          "notes": ""
        }
      ],
      "notes": [
        "Một bản ghi đại diện cho họ sản phẩm; không tách các cỡ catalogue thành sản phẩm độc lập."
      ],
      "updated_at": "2026-11-19"
    },
    {
      "id": "maina-universal-shaft-heavy-duty-series",
      "name": "MAINA Universal Shafts — Heavy Duty Series",
      "brand": "MAINA",
      "model": "Heavy Duty Series",
      "joint_type": "",
      "product_level": "family",
      "description": "Họ trục vạn năng tải nặng của MAINA cho truyền động công nghiệp yêu cầu cao.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "torque": {
        "kind": null,
        "range": null
      },
      "fatigue_torque_nm": null,
      "fatigue_kind": null,
      "angle_max_deg": null,
      "diameter": {
        "kind": "rotation",
        "range": {
          "min": null,
          "max": 1300
        }
      },
      "bore_diameter_mm": null,
      "max_speed_rpm": null,
      "size_count": 0,
      "size_table": null,
      "applications": [
        "Nhà máy cán",
        "Truyền động công nghiệp tải nặng"
      ],
      "spec": {},
      "image": null,
      "sources": [
        {
          "title": "MAINA Universal Shafts",
          "url": "https://www.maina.it/products/universal-shafts/",
          "page": null,
          "notes": ""
        },
        {
          "title": "MAINA Universal Shafts Catalogue 250G",
          "url": "https://www.maina.it/wp-content/uploads/Maina_Universal_shafts.pdf",
          "page": null,
          "notes": ""
        }
      ],
      "notes": [
        "Đường kính quay tối đa là giới hạn tổng quan của họ Heavy Duty trên trang hãng."
      ],
      "updated_at": "2026-11-19"
    },
    {
      "id": "maina-universal-shaft-hishaft",
      "name": "MAINA HISHAFT® Universal Shaft",
      "brand": "MAINA",
      "model": "HISHAFT",
      "joint_type": "",
      "product_level": "family",
      "description": "Họ truyền động trục vạn năng tăng cường của MAINA cho đường kính quay tiêu chuẩn với hiệu năng và tuổi thọ ổ lăn cao hơn.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "torque": {
        "kind": null,
        "range": null
      },
      "fatigue_torque_nm": null,
      "fatigue_kind": null,
      "angle_max_deg": null,
      "diameter": {
        "kind": null,
        "range": null
      },
      "bore_diameter_mm": null,
      "max_speed_rpm": null,
      "size_count": 0,
      "size_table": null,
      "applications": [
        "Nhà máy cán",
        "Truyền động công nghiệp tải nặng"
      ],
      "spec": {
        "series_type": "strengthened",
        "rotation_diameter_class": "standard"
      },
      "image": null,
      "sources": [
        {
          "title": "MAINA Universal Shafts",
          "url": "https://www.maina.it/products/universal-shafts/",
          "page": null,
          "notes": ""
        },
        {
          "title": "MAINA Universal Shafts Catalogue 250G",
          "url": "https://www.maina.it/wp-content/uploads/Maina_Universal_shafts.pdf",
          "page": null,
          "notes": ""
        }
      ],
      "notes": [
        "Trang hãng mô tả tăng hiệu năng và tuổi thọ ổ lăn nhưng không công bố một hệ số tăng chung cho toàn họ."
      ],
      "updated_at": "2026-11-19"
    },
    {
      "id": "green-gear-universal-spindles",
      "name": "Green Gear Universal Spindles",
      "brand": "Green Gear Trasmissioni",
      "model": "Universal Spindles",
      "joint_type": "",
      "product_level": "family",
      "description": "Dòng trục Cardan/universal spindle thiết kế theo yêu cầu cho truyền động công nghiệp, gồm các ứng dụng sắt thép tải nặng.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "torque": {
        "kind": null,
        "range": null
      },
      "fatigue_torque_nm": null,
      "fatigue_kind": null,
      "angle_max_deg": null,
      "diameter": {
        "kind": null,
        "range": null
      },
      "bore_diameter_mm": null,
      "max_speed_rpm": null,
      "size_count": 0,
      "size_table": null,
      "applications": [
        "Nhà máy sắt thép",
        "Khai khoáng",
        "Xử lý chất thải",
        "Nhà máy xi măng",
        "Vận tải",
        "Nhà máy giấy"
      ],
      "spec": {
        "design_basis": "Tailor-made"
      },
      "image": "assets/cardan-shaft/green-gear-universal-spindles.webp",
      "sources": [
        {
          "title": "Green Gear Products",
          "url": "https://greengeartrasmissioni.com/en/products/",
          "page": null,
          "notes": ""
        },
        {
          "title": "Green Gear Application Sectors",
          "url": "https://greengeartrasmissioni.com/en/application-sectors/",
          "page": null,
          "notes": ""
        },
        {
          "title": "KIDUCO Cardan collection",
          "url": "https://www.kiduco.com.vn/collections/all/cardan",
          "page": null,
          "notes": "Xác nhận KIDUCO giới thiệu Trục Cardan Green Gear Universal Shafts."
        }
      ],
      "notes": [
        "Trang hãng không công bố dải kích thước chung; cần bản vẽ/cấu hình theo dự án trước khi lựa chọn."
      ],
      "updated_at": "2026-11-19"
    }
  ]
};
})(typeof window!=='undefined'?window:globalThis);
