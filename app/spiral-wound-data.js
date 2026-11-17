(function(root){'use strict';
const sources = [
  {
    "id": "kiduco-swg",
    "title": "KIDUCO — Spiral Wound Gasket",
    "url": "https://www.kiduco.com.vn/spiral-wound-gasket",
    "scope": "Xác nhận các hãng gioăng xoắn KIDUCO phân phối chính hãng: KLINGER, Garlock, VALQUA, TaeHwa, KUKIL INNOT và Ningbo Sunwell."
  },
  {
    "id": "klinger-maxiflex",
    "title": "KLINGER — MAXIFLEX Spiral Wound Gaskets",
    "url": "https://www.klinger.com.au/products/gaskets/metallic-gaskets/spiral-wound-gasket/",
    "scope": "Kiểu kết cấu, tiêu chuẩn mặt bích, vật liệu chèn và ứng dụng."
  },
  {
    "id": "klinger-maxiflex-pdf",
    "title": "KLINGER — MAXIFLEX Product Document",
    "url": "https://www.klinger.com.au/wp-content/uploads/2021/05/Maxiflex-Spiral-Wound-Gaskets-Product-Document.pdf",
    "scope": "Cấu tạo, ASME B16.20 và API 6FB."
  },
  {
    "id": "klinger-maxiflex-se",
    "title": "KLINGER — MAXIFLEX Technical Data",
    "url": "https://www.klinger.se/en/products/gasket/metallic-gaskets/klinger-maxiflex/",
    "scope": "Giới hạn nhiệt độ, áp suất và vật liệu tiêu chuẩn."
  },
  {
    "id": "klinger-maxiflex-ptfe",
    "title": "KLINGER — MAXIFLEX PTFE Filled & Special Chem Series",
    "url": "https://www.klinger-international.com/en/products/gaskets/metallic-gaskets/",
    "scope": "Thông số dòng PTFE nguyên chất chịu hóa chất ăn mòn mạnh, tiêu chuẩn FDA."
  },
  {
    "id": "klinger-maxiflex-rj",
    "title": "KLINGER — MAXIFLEX Type RJ for RTJ Flanges",
    "url": "https://www.klinger.co.at/en/products/gaskets/metallic-gaskets/",
    "scope": "Thiết kế gioăng xoắn thay thế và chuyển đổi rãnh bích RTJ API 6A / ASME B16.5."
  },
  {
    "id": "garlock-flexseal",
    "title": "Garlock — FLEXSEAL Spiral Wound Gaskets",
    "url": "https://legacy.garlock.com/en/products/flexseal-spiral-wound-gaskets",
    "scope": "Danh mục RW, RWI, SW, SWI, EDGE, Heat Shield và ULE."
  },
  {
    "id": "garlock-spec",
    "title": "Garlock — FLEXSEAL Spiral Wound Gaskets Spec Sheet",
    "url": "https://www.garlock.com/userfiles/documents/products/fl/ex/se/al/_s/pi/ra/l_/wo/un/flexseal_spiral_wound_gaskets_specsheet_na_2017-03_en.pdf",
    "scope": "ASME B16.20, vật liệu, dải kích thước và dung sai."
  },
  {
    "id": "garlock-edge",
    "title": "Garlock — EDGE Gaskets",
    "url": "https://legacy.garlock.com/en/products/edge-gaskets",
    "scope": "STABL-LOCK inner wrap và vòng ngoài có lỗ thoát."
  },
  {
    "id": "garlock-ule",
    "title": "Garlock — FLEXSEAL ULE",
    "url": "https://legacy.garlock.com/en/products/flexseal-ule-ultra-low-emissions-spiral-wound-gaskets",
    "scope": "Kết quả API 6FB, CFET và cấu hình kiểm soát phát thải."
  },
  {
    "id": "garlock-low-load",
    "title": "Garlock — Metallic Gaskets Engineering Guide",
    "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock_GMG%201-1_12.2018_LR_EN-NA.pdf",
    "scope": "FLEXSEAL Low Load, cấp áp suất và giới hạn nhiệt độ."
  },
  {
    "id": "garlock-thermapur",
    "title": "Garlock — THERMa-PUR Spiral Wound Gaskets (up to 1000°C)",
    "url": "https://www.garlock.com/en/products/therma-pur-spiral-wound-gaskets",
    "scope": "Thông số vật liệu THERMa-PUR chịu nhiệt cực hạn 1000°C chống oxy hóa."
  },
  {
    "id": "garlock-heat-shield",
    "title": "Garlock — Heat Shield Spiral Wound Gaskets",
    "url": "https://www.garlock.com/en/products/heat-shield-gaskets",
    "scope": "Kết cấu bọc Mica tản nhiệt và chống oxy hóa lõi than chì đến 815°C."
  },
  {
    "id": "valqua-category",
    "title": "VALQUA — Spiral Wound Gasket",
    "url": "https://www.valqua.co.jp/products/category/seal/metal_gasket/spiral_wound/",
    "scope": "Danh mục chính thức các dòng BLACKTIGHT, WHITETIGHT, CLEANTIGHT và mica."
  },
  {
    "id": "valqua-series",
    "title": "VALQUA — No. 8590 / 6590 / 7590 / M590 Series",
    "url": "https://www.valqua.co.jp/wp-content/uploads/pdf/products/zy03_1103.pdf",
    "scope": "Mã kết cấu và chiều dày danh nghĩa."
  },
  {
    "id": "valqua-limits",
    "title": "VALQUA — Spiral Wound Gasket Technical Data",
    "url": "https://www.valqua.co.jp/wp-content/uploads/pdf/products/zy03_0611.pdf",
    "scope": "Giới hạn nhiệt độ, áp suất, tiêu chuẩn mặt bích và vật liệu."
  },
  {
    "id": "taehwa-catalog-swg",
    "title": "TaeHwa Kalpa Seal — TH4060 Series Spiral Wound Gasket Catalogue",
    "url": "https://taehwa.onplusweb.com/Semi-MetallicMetallicGasket",
    "scope": "Dữ liệu kỹ thuật chính hãng dòng TH4060 (Basic), TH4061 (Inner), TH4062 (Outer), TH4063 (IR/OR) và TH4064 (FSG Fire Safe 700°C)."
  },
  {
    "id": "kukil-innot-swg",
    "title": "KUKIL INNOT (Kukil Innotech Co., Ltd.) — KIG Series Technical Data",
    "url": "http://www.kukil.com/product/spiral.php",
    "scope": "Dữ liệu kỹ thuật KIG-100, KIG-200, KIG-300, KIG-400 và KIG-500 HE theo ASME B16.20, KS B 1538, JIS B 2404."
  },
  {
    "id": "sunwel-sw600-catalog",
    "title": "Ningbo Sunwell Sealing Materials Co., Ltd. — SW600 Series Technical Catalogue",
    "url": "https://www.sunwellseals.com/spiral-wound-gasket/standard-spiral-wound-gasket.html",
    "scope": "Catalogue kỹ thuật dòng SW600-R, SW600-IR, SW600-CG, SW600-CGI và SW600-HE theo ASME B16.20, EN 1514-2, API 6A."
  }
];
const common = {
  "stock_status": "Chưa xác nhận tồn kho",
  "image": "",
  "mediums": [
    "Hơi nước",
    "Dầu và hydrocarbon",
    "Khí",
    "Nước",
    "Hóa chất công nghiệp"
  ]
};
const klinger = {
  "brand": "KLINGER",
  "country": "Đức / tập đoàn KLINGER",
  "family": "MAXIFLEX",
  "flange_standards": [
    "ASME B16.5 / B16.20",
    "DIN",
    "BS 10",
    "JIS",
    "AS 2129"
  ],
  "pressure_classes": [
    "Class 150",
    "Class 300",
    "Class 400",
    "Class 600",
    "Class 900",
    "Class 1500",
    "Class 2500",
    "PN 10",
    "PN 16",
    "PN 25",
    "PN 40",
    "PN 64",
    "PN 100",
    "PN 160",
    "PN 250"
  ],
  "winding_materials": [
    "Thép không gỉ 316L",
    "Thép không gỉ 304",
    "Inconel 600/625",
    "Monel 400",
    "Hastelloy C276",
    "Titanium"
  ],
  "ring_materials": [
    "Vòng ngoài thép carbon sơn bảo vệ",
    "Vòng trong 316L theo cấu hình",
    "Thép không gỉ 304/316L"
  ],
  "size_range": "DN 10–DN 2000 mm (NPS 1/2–60 in); nhận kích thước phi tiêu chuẩn theo bản vẽ",
  "pressure_max_bar": 250,
  "thickness_mm": [
    "3,2 mm",
    "4,5 mm",
    "6,4 mm",
    "7,2 mm"
  ],
  "spec_modes": [
    "Có tiêu chuẩn",
    "Phi tiêu chuẩn"
  ],
  "source_ids": [
    "kiduco-swg",
    "klinger-maxiflex",
    "klinger-maxiflex-pdf",
    "klinger-maxiflex-se"
  ]
};
const garlock = {
  "brand": "Garlock",
  "country": "Hoa Kỳ (USA)",
  "family": "FLEXSEAL",
  "flange_standards": [
    "ASME B16.20",
    "ASME B16.5",
    "API 605",
    "ASME B16.47 Series A & B",
    "Kích thước phi tiêu chuẩn"
  ],
  "pressure_classes": [
    "Class 150",
    "Class 300",
    "Class 400",
    "Class 600",
    "Class 900",
    "Class 1500",
    "Class 2500"
  ],
  "winding_materials": [
    "304 SS",
    "316L SS",
    "321 SS",
    "347 SS",
    "Inconel 600/625",
    "Monel 400",
    "Hastelloy C276",
    "Titanium"
  ],
  "ring_materials": [
    "Thép carbon sơn bảo vệ",
    "Thép không gỉ 304/316L theo cấu hình",
    "Hợp kim đặc biệt theo yêu cầu"
  ],
  "size_range": "NPS 1/2–24 theo ASME; kích thước phi tiêu chuẩn đến 60 in và lớn hơn",
  "pressure_max_bar": 250,
  "thickness_mm": [
    "3,2 mm",
    "4,5 mm",
    "6,4 mm",
    "7,2 mm"
  ],
  "spec_modes": [
    "Có tiêu chuẩn",
    "Phi tiêu chuẩn"
  ],
  "source_ids": [
    "kiduco-swg",
    "garlock-flexseal",
    "garlock-spec"
  ]
};
const valqua = {
  "brand": "VALQUA",
  "country": "Nhật Bản (Japan)",
  "family": "VALQUA Spiral Wound",
  "flange_standards": [
    "JIS B 2220 / JIS B 2404",
    "JPI / ANSI",
    "ASME B16.20",
    "MSS SP-44",
    "Kích thước thiết bị phi tiêu chuẩn"
  ],
  "pressure_classes": [
    "JIS 10K",
    "JIS 16K",
    "JIS 20K",
    "JIS 30K",
    "JIS 40K",
    "JIS 63K",
    "Class 150",
    "Class 300",
    "Class 400",
    "Class 600",
    "Class 900",
    "Class 1500",
    "Class 2500"
  ],
  "winding_materials": [
    "SUS304 / 304L",
    "SUS316 / 316L",
    "SUS321 / 347",
    "Titanium",
    "Nickel",
    "Monel"
  ],
  "ring_materials": [
    "Thép carbon (chỉ vòng ngoài)",
    "Thép không gỉ SUS304/SUS316",
    "Titanium / Nickel / Monel"
  ],
  "size_range": "JIS DN 10–400; phi tiêu chuẩn ID 10–4000 mm",
  "pressure_max_bar": 300,
  "thickness_mm": [
    "3,2 mm",
    "4,5 mm",
    "6,4 mm"
  ],
  "spec_modes": [
    "Có tiêu chuẩn",
    "Phi tiêu chuẩn"
  ],
  "source_ids": [
    "kiduco-swg",
    "valqua-category",
    "valqua-series",
    "valqua-limits"
  ]
};
const taehwa = {
  "brand": "TAEHWA",
  "country": "Hàn Quốc (South Korea)",
  "family": "TH4060 Series",
  "flange_standards": [
    "JIS B2404",
    "JPI 7S-41",
    "ASME B16.20",
    "EN 1514-2",
    "KS B 1538",
    "Kích thước phi tiêu chuẩn"
  ],
  "pressure_classes": [
    "JIS 10K",
    "JIS 16K",
    "JIS 20K",
    "JIS 30K",
    "JIS 40K",
    "JIS 63K",
    "Class 150",
    "Class 300",
    "Class 400",
    "Class 600",
    "Class 900",
    "Class 1500",
    "Class 2500",
    "PN 16",
    "PN 25",
    "PN 40",
    "PN 100",
    "PN 250"
  ],
  "winding_materials": [
    "SUS304",
    "SUS316L",
    "SUS321",
    "SUS347",
    "Inconel 600/625",
    "Monel 400",
    "Hastelloy C276"
  ],
  "ring_materials": [
    "Thép carbon mạ kẽm / sơn chống rỉ",
    "SUS304",
    "SUS316L",
    "SUS347"
  ],
  "size_range": "DN 10–DN 2000 mm (NPS 1/2–60 in); nhận gia công phi tiêu chuẩn",
  "pressure_max_bar": 300,
  "thickness_mm": [
    "3,2 mm",
    "4,5 mm",
    "6,4 mm"
  ],
  "spec_modes": [
    "Có tiêu chuẩn",
    "Phi tiêu chuẩn"
  ],
  "source_ids": [
    "kiduco-swg",
    "taehwa-catalog-swg"
  ]
};
const kukil = {
  "brand": "KUKIL INNOT",
  "country": "Hàn Quốc (South Korea)",
  "family": "KIG Series",
  "flange_standards": [
    "ASME B16.20",
    "KS B 1538",
    "JIS B 2404",
    "DIN EN 1514-2",
    "TEMA",
    "Kích thước phi tiêu chuẩn"
  ],
  "pressure_classes": [
    "KS 10K",
    "KS 20K",
    "KS 30K",
    "KS 40K",
    "JIS 10K",
    "JIS 16K",
    "JIS 20K",
    "JIS 30K",
    "JIS 40K",
    "JIS 63K",
    "Class 150",
    "Class 300",
    "Class 400",
    "Class 600",
    "Class 900",
    "Class 1500",
    "Class 2500",
    "PN 16",
    "PN 25",
    "PN 40",
    "PN 100",
    "PN 250"
  ],
  "winding_materials": [
    "STS304",
    "STS316L",
    "STS321",
    "Monel 400",
    "Inconel 625",
    "Hastelloy C276",
    "Titanium"
  ],
  "ring_materials": [
    "Thép carbon mạ kẽm",
    "STS304",
    "STS316L",
    "Monel 400",
    "Inconel 625"
  ],
  "size_range": "DN 15–DN 2500 mm (NPS 1/2–60 in); nhận gia công theo bản vẽ TEMA bồn trao đổi nhiệt",
  "pressure_max_bar": 300,
  "thickness_mm": [
    "3,2 mm",
    "4,5 mm",
    "6,4 mm",
    "7,2 mm"
  ],
  "spec_modes": [
    "Có tiêu chuẩn",
    "Phi tiêu chuẩn"
  ],
  "source_ids": [
    "kiduco-swg",
    "kukil-innot-swg"
  ]
};
const sunwel = {
  "brand": "Ningbo Sunwell",
  "country": "Trung Quốc (China)",
  "family": "SUNWELL SW600 Series",
  "flange_standards": [
    "ASME B16.20",
    "EN 1514-2",
    "DIN 2690",
    "JIS B2404",
    "HG/T 20610",
    "BS 3381",
    "TEMA",
    "Kích thước phi tiêu chuẩn"
  ],
  "pressure_classes": [
    "Class 150",
    "Class 300",
    "Class 400",
    "Class 600",
    "Class 900",
    "Class 1500",
    "Class 2500",
    "PN 10",
    "PN 16",
    "PN 25",
    "PN 40",
    "PN 64",
    "PN 100",
    "PN 160",
    "PN 250",
    "JIS 10K",
    "JIS 16K",
    "JIS 20K",
    "JIS 30K",
    "JIS 40K",
    "JIS 63K"
  ],
  "winding_materials": [
    "SS304",
    "SS304L",
    "SS316",
    "SS316L",
    "SS321",
    "Monel 400",
    "Inconel 600/625",
    "Hastelloy C276",
    "Titanium"
  ],
  "ring_materials": [
    "Thép carbon mạ kẽm / sơn vàng",
    "SS304",
    "SS316L",
    "Inconel 625",
    "Monel 400"
  ],
  "size_range": "DN 10–DN 3000 mm (NPS 1/2–80 in); nhận gia công vách ngăn TEMA theo bản vẽ",
  "pressure_max_bar": 300,
  "thickness_mm": [
    "3,2 mm",
    "4,5 mm",
    "6,4 mm",
    "7,2 mm"
  ],
  "spec_modes": [
    "Có tiêu chuẩn",
    "Phi tiêu chuẩn"
  ],
  "source_ids": [
    "kiduco-swg",
    "sunwel-sw600-catalog"
  ]
};

const products = [
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "KLINGER",
    "country": "Đức / tập đoàn KLINGER",
    "family": "MAXIFLEX",
    "flange_standards": [
      "ASME B16.5 / B16.20",
      "DIN",
      "BS 10",
      "JIS",
      "AS 2129"
    ],
    "pressure_classes": [
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 10",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 64",
      "PN 100",
      "PN 160",
      "PN 250"
    ],
    "winding_materials": [
      "Thép không gỉ 316L",
      "Thép không gỉ 304",
      "Inconel 600/625",
      "Monel 400",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Vòng ngoài thép carbon sơn bảo vệ",
      "Vòng trong 316L theo cấu hình",
      "Thép không gỉ 304/316L"
    ],
    "size_range": "DN 10–DN 2000 mm (NPS 1/2–60 in); nhận kích thước phi tiêu chuẩn theo bản vẽ",
    "pressure_max_bar": 250,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "klinger-maxiflex",
      "klinger-maxiflex-pdf",
      "klinger-maxiflex-se"
    ],
    "id": "klinger-maxiflex-crir",
    "name": "KLINGER MAXIFLEX CRIR",
    "style": "CRIR — vòng trong và vòng định tâm",
    "construction_types": [
      "Vòng trong + vòng ngoài (IR/OR)"
    ],
    "filler_materials": [
      "Graphite (tiêu chuẩn)",
      "PTFE / Mica theo yêu cầu"
    ],
    "temp_min_c": -200,
    "temp_max_c": 550,
    "standards": [
      "ASME B16.20",
      "API 6FB"
    ],
    "features": [
      "Vòng trong bảo vệ mép trong",
      "Vòng ngoài định tâm"
    ],
    "applications": [
      "Mặt bích raised face",
      "Dịch vụ áp suất / nhiệt độ cao"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "KLINGER",
    "country": "Đức / tập đoàn KLINGER",
    "family": "MAXIFLEX",
    "flange_standards": [
      "ASME B16.5 / B16.20",
      "DIN",
      "BS 10",
      "JIS",
      "AS 2129"
    ],
    "pressure_classes": [
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 10",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 64",
      "PN 100",
      "PN 160",
      "PN 250"
    ],
    "winding_materials": [
      "Thép không gỉ 316L",
      "Thép không gỉ 304",
      "Inconel 600/625",
      "Monel 400",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Vòng ngoài thép carbon sơn bảo vệ",
      "Vòng trong 316L theo cấu hình",
      "Thép không gỉ 304/316L"
    ],
    "size_range": "DN 10–DN 2000 mm (NPS 1/2–60 in); nhận kích thước phi tiêu chuẩn theo bản vẽ",
    "pressure_max_bar": 250,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "klinger-maxiflex",
      "klinger-maxiflex-pdf",
      "klinger-maxiflex-se"
    ],
    "id": "klinger-maxiflex-cr",
    "name": "KLINGER MAXIFLEX CR",
    "style": "CR — vòng định tâm",
    "construction_types": [
      "Vòng ngoài (Outer ring)"
    ],
    "filler_materials": [
      "Graphite (tiêu chuẩn)",
      "PTFE / Mica theo yêu cầu"
    ],
    "temp_min_c": -200,
    "temp_max_c": 550,
    "standards": [
      "ASME B16.20",
      "API 6FB"
    ],
    "features": [
      "Vòng ngoài định tâm",
      "Cấu hình phổ biến cho mặt bích raised face"
    ],
    "applications": [
      "Đường ống công nghiệp",
      "Mặt bích raised face"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "KLINGER",
    "country": "Đức / tập đoàn KLINGER",
    "family": "MAXIFLEX",
    "flange_standards": [
      "ASME B16.5 / B16.20",
      "DIN",
      "BS 10",
      "JIS",
      "AS 2129"
    ],
    "pressure_classes": [
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 10",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 64",
      "PN 100",
      "PN 160",
      "PN 250"
    ],
    "winding_materials": [
      "Thép không gỉ 316L",
      "Thép không gỉ 304",
      "Inconel 600/625",
      "Monel 400",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Vòng ngoài thép carbon sơn bảo vệ",
      "Vòng trong 316L theo cấu hình",
      "Thép không gỉ 304/316L"
    ],
    "size_range": "DN 10–DN 2000 mm (NPS 1/2–60 in); nhận kích thước phi tiêu chuẩn theo bản vẽ",
    "pressure_max_bar": 250,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "klinger-maxiflex",
      "klinger-maxiflex-pdf",
      "klinger-maxiflex-se"
    ],
    "id": "klinger-maxiflex-rir",
    "name": "KLINGER MAXIFLEX RIR",
    "style": "RIR — vòng trong",
    "construction_types": [
      "Vòng trong (Inner ring)"
    ],
    "filler_materials": [
      "Graphite (tiêu chuẩn)",
      "PTFE / Mica theo yêu cầu"
    ],
    "temp_min_c": -200,
    "temp_max_c": 550,
    "standards": [
      "ASME B16.20"
    ],
    "features": [
      "Vòng trong kim loại",
      "Không có vòng định tâm ngoài"
    ],
    "applications": [
      "Mặt bích tongue-and-groove",
      "Male-and-female"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "KLINGER",
    "country": "Đức / tập đoàn KLINGER",
    "family": "MAXIFLEX",
    "flange_standards": [
      "ASME B16.5 / B16.20",
      "DIN",
      "BS 10",
      "JIS",
      "AS 2129"
    ],
    "pressure_classes": [
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 10",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 64",
      "PN 100",
      "PN 160",
      "PN 250"
    ],
    "winding_materials": [
      "Thép không gỉ 316L",
      "Thép không gỉ 304",
      "Inconel 600/625",
      "Monel 400",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Vòng ngoài thép carbon sơn bảo vệ",
      "Vòng trong 316L theo cấu hình",
      "Thép không gỉ 304/316L"
    ],
    "size_range": "DN 10–DN 2000 mm (NPS 1/2–60 in); nhận kích thước phi tiêu chuẩn theo bản vẽ",
    "pressure_max_bar": 250,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "klinger-maxiflex",
      "klinger-maxiflex-pdf",
      "klinger-maxiflex-se"
    ],
    "id": "klinger-maxiflex-r",
    "name": "KLINGER MAXIFLEX R",
    "style": "R — dạng cơ bản",
    "construction_types": [
      "Basic"
    ],
    "filler_materials": [
      "Graphite (tiêu chuẩn)",
      "PTFE / Mica theo yêu cầu"
    ],
    "temp_min_c": -200,
    "temp_max_c": 550,
    "standards": [
      "ASME B16.20"
    ],
    "features": [
      "Phần tử quấn xoắn không vòng"
    ],
    "applications": [
      "Mặt bích tongue-and-groove",
      "Male-and-female"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "KLINGER",
    "country": "Đức / tập đoàn KLINGER",
    "family": "MAXIFLEX",
    "flange_standards": [
      "ASME B16.5 / B16.20",
      "DIN",
      "BS 10",
      "JIS",
      "AS 2129"
    ],
    "pressure_classes": [
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 10",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 64",
      "PN 100",
      "PN 160",
      "PN 250"
    ],
    "winding_materials": [
      "Thép không gỉ 316L",
      "Thép không gỉ 304",
      "Inconel 600/625",
      "Monel 400",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Vòng ngoài thép carbon sơn bảo vệ",
      "Vòng trong 316L theo cấu hình",
      "Thép không gỉ 304/316L"
    ],
    "size_range": "DN 10–DN 2000 mm (NPS 1/2–60 in); nhận kích thước phi tiêu chuẩn theo bản vẽ",
    "pressure_max_bar": 250,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "klinger-maxiflex",
      "klinger-maxiflex-pdf",
      "klinger-maxiflex-se"
    ],
    "id": "klinger-maxiflex-r-graflex",
    "name": "KLINGER MAXIFLEX R Graflex Faced",
    "style": "R phủ Graflex 0,5 mm",
    "construction_types": [
      "Basic"
    ],
    "filler_materials": [
      "Graphite",
      "Lớp mặt Graflex 0,5 mm"
    ],
    "temp_min_c": -200,
    "temp_max_c": 550,
    "standards": [
      "Theo tài liệu MAXIFLEX"
    ],
    "features": [
      "Hai mặt phủ Graflex 0,5 mm",
      "Tăng khả năng làm kín bề mặt"
    ],
    "applications": [
      "Mặt bích có độ nhám bề mặt cần bù",
      "Dịch vụ nhiệt độ cao"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "KLINGER",
    "country": "Đức / tập đoàn KLINGER",
    "family": "MAXIFLEX",
    "flange_standards": [
      "ASME B16.5 / B16.20",
      "DIN",
      "BS 10",
      "JIS",
      "AS 2129"
    ],
    "pressure_classes": [
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 10",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 64",
      "PN 100",
      "PN 160",
      "PN 250"
    ],
    "winding_materials": [
      "Thép không gỉ 316L",
      "Thép không gỉ 304",
      "Inconel 600/625",
      "Monel 400",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Vòng ngoài thép carbon sơn bảo vệ",
      "Vòng trong 316L theo cấu hình",
      "Thép không gỉ 304/316L"
    ],
    "size_range": "DN 10–DN 2000 mm (NPS 1/2–60 in); nhận kích thước phi tiêu chuẩn theo bản vẽ",
    "pressure_max_bar": 250,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "klinger-maxiflex",
      "klinger-maxiflex-pdf",
      "klinger-maxiflex-se"
    ],
    "id": "klinger-maxiflex-htx",
    "name": "KLINGER MAXIFLEX HTX",
    "style": "HTX — nhiệt độ rất cao",
    "construction_types": [
      "Theo thiết kế đặc biệt"
    ],
    "filler_materials": [
      "Mica + Graphite"
    ],
    "temp_min_c": -200,
    "temp_max_c": 900,
    "standards": [
      "Theo tài liệu MAXIFLEX"
    ],
    "features": [
      "Chèn kết hợp mica và graphite",
      "Thiết kế cho nhiệt độ cao"
    ],
    "applications": [
      "Khí xả",
      "Thiết bị nhiệt độ rất cao"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "KLINGER",
    "country": "Đức / tập đoàn KLINGER",
    "family": "MAXIFLEX",
    "flange_standards": [
      "ASME B16.5 / B16.20",
      "DIN",
      "BS 10",
      "JIS",
      "AS 2129"
    ],
    "pressure_classes": [
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 10",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 64",
      "PN 100",
      "PN 160",
      "PN 250"
    ],
    "winding_materials": [
      "Thép không gỉ 316L",
      "Thép không gỉ 304",
      "Inconel 600/625",
      "Monel 400",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Vòng ngoài thép carbon sơn bảo vệ",
      "Vòng trong 316L theo cấu hình",
      "Thép không gỉ 304/316L"
    ],
    "size_range": "DN 10–DN 2000 mm (NPS 1/2–60 in); nhận kích thước phi tiêu chuẩn theo bản vẽ",
    "pressure_max_bar": 100,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "klinger-maxiflex",
      "klinger-maxiflex-ptfe"
    ],
    "id": "klinger-maxiflex-ptfe",
    "name": "KLINGER MAXIFLEX CRIR-PTFE",
    "style": "CRIR-PTFE — Vòng trong & ngoài, đệm PTFE nguyên chất kháng hóa chất",
    "construction_types": [
      "Vòng trong + vòng ngoài (IR/OR)"
    ],
    "filler_materials": [
      "PTFE nguyên chất (Virgin PTFE)"
    ],
    "temp_min_c": -200,
    "temp_max_c": 260,
    "standards": [
      "ASME B16.20",
      "FDA 21 CFR 177.1550",
      "TA-Luft (VDI 2440)"
    ],
    "features": [
      "Đệm 100% PTFE kháng hóa chất toàn dải pH 0–14",
      "Vòng trong ngăn chặn dòng chảy xoáy làm lún đệm PTFE",
      "Không làm nhiễm bẩn môi chất tinh khiết"
    ],
    "applications": [
      "Axit vô cơ & hữu cơ mạnh",
      "Dược phẩm & thực phẩm",
      "Khí hóa lỏng sinh hàn LNG/LPG"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "KLINGER",
    "country": "Đức / tập đoàn KLINGER",
    "family": "MAXIFLEX",
    "flange_standards": [
      "ASME B16.5 / B16.20",
      "DIN",
      "BS 10",
      "JIS",
      "AS 2129"
    ],
    "pressure_classes": [
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 10",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 64",
      "PN 100",
      "PN 160",
      "PN 250"
    ],
    "winding_materials": [
      "Thép không gỉ 316L",
      "Thép không gỉ 304",
      "Inconel 600/625",
      "Monel 400",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Vòng ngoài thép carbon sơn bảo vệ",
      "Vòng trong 316L theo cấu hình",
      "Thép không gỉ 304/316L"
    ],
    "size_range": "DN 10–DN 2000 mm (NPS 1/2–60 in); nhận kích thước phi tiêu chuẩn theo bản vẽ",
    "pressure_max_bar": 250,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "klinger-maxiflex",
      "klinger-maxiflex-rj"
    ],
    "id": "klinger-maxiflex-rj",
    "name": "KLINGER MAXIFLEX RJ (Type RJ)",
    "style": "RJ — Chuyển đổi và thay thế rãnh bích RTJ",
    "construction_types": [
      "Theo thiết kế đặc biệt",
      "Vòng ngoài (Outer ring)"
    ],
    "filler_materials": [
      "Graphite chất lượng cao",
      "PTFE"
    ],
    "temp_min_c": -200,
    "temp_max_c": 550,
    "standards": [
      "ASME B16.20",
      "API 6A"
    ],
    "features": [
      "Lắp trực tiếp vào rãnh bích RTJ mà không cần gia công lại mặt bích",
      "Phần đệm xoắn đàn hồi bù trừ rãnh bích bị xước hoặc mòn",
      "Tiết kiệm chi phí bảo dưỡng đáng kể so với vòng đệm kim loại RTJ khối"
    ],
    "applications": [
      "Miệng giếng khoan dầu khí",
      "Mặt bích rãnh RTJ Class 300–2500",
      "Đường ống khí đốt áp lực cao"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "Garlock",
    "country": "Hoa Kỳ (USA)",
    "family": "FLEXSEAL",
    "flange_standards": [
      "ASME B16.20",
      "ASME B16.5",
      "API 605",
      "ASME B16.47 Series A & B",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500"
    ],
    "winding_materials": [
      "304 SS",
      "316L SS",
      "321 SS",
      "347 SS",
      "Inconel 600/625",
      "Monel 400",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Thép carbon sơn bảo vệ",
      "Thép không gỉ 304/316L theo cấu hình",
      "Hợp kim đặc biệt theo yêu cầu"
    ],
    "size_range": "NPS 1/2–24 theo ASME; kích thước phi tiêu chuẩn đến 60 in và lớn hơn",
    "pressure_max_bar": 250,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "garlock-flexseal",
      "garlock-spec"
    ],
    "id": "garlock-flexseal-rw",
    "name": "Garlock FLEXSEAL RW",
    "style": "RW — vòng định tâm",
    "construction_types": [
      "Vòng ngoài (Outer ring)"
    ],
    "filler_materials": [
      "Graphite",
      "PTFE",
      "THERMa-PUR theo cấu hình"
    ],
    "temp_min_c": -200,
    "temp_max_c": 1093,
    "standards": [
      "ASME B16.20"
    ],
    "features": [
      "Vòng ngoài định tâm",
      "Dải vật liệu kim loại và chèn rộng"
    ],
    "applications": [
      "Mặt bích raised face",
      "Đường ống công nghiệp"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "Garlock",
    "country": "Hoa Kỳ (USA)",
    "family": "FLEXSEAL",
    "flange_standards": [
      "ASME B16.20",
      "ASME B16.5",
      "API 605",
      "ASME B16.47 Series A & B",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500"
    ],
    "winding_materials": [
      "304 SS",
      "316L SS",
      "321 SS",
      "347 SS",
      "Inconel 600/625",
      "Monel 400",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Thép carbon sơn bảo vệ",
      "Thép không gỉ 304/316L theo cấu hình",
      "Hợp kim đặc biệt theo yêu cầu"
    ],
    "size_range": "NPS 1/2–24 theo ASME; kích thước phi tiêu chuẩn đến 60 in và lớn hơn",
    "pressure_max_bar": 250,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "garlock-flexseal",
      "garlock-spec"
    ],
    "id": "garlock-flexseal-rwi",
    "name": "Garlock FLEXSEAL RWI",
    "style": "RWI — vòng trong và vòng định tâm",
    "construction_types": [
      "Vòng trong + vòng ngoài (IR/OR)"
    ],
    "filler_materials": [
      "Graphite",
      "PTFE",
      "THERMa-PUR theo cấu hình"
    ],
    "temp_min_c": -200,
    "temp_max_c": 1093,
    "standards": [
      "ASME B16.20"
    ],
    "features": [
      "Vòng trong chống xói mòn",
      "Vòng ngoài định tâm"
    ],
    "applications": [
      "Raised face áp suất cao",
      "Môi chất tốc độ cao"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "Garlock",
    "country": "Hoa Kỳ (USA)",
    "family": "FLEXSEAL",
    "flange_standards": [
      "ASME B16.20",
      "ASME B16.5",
      "API 605",
      "ASME B16.47 Series A & B",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500"
    ],
    "winding_materials": [
      "304 SS",
      "316L SS",
      "321 SS",
      "347 SS",
      "Inconel 600/625",
      "Monel 400",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Thép carbon sơn bảo vệ",
      "Thép không gỉ 304/316L theo cấu hình",
      "Hợp kim đặc biệt theo yêu cầu"
    ],
    "size_range": "NPS 1/2–24 theo ASME; kích thước phi tiêu chuẩn đến 60 in và lớn hơn",
    "pressure_max_bar": 250,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "garlock-flexseal",
      "garlock-spec"
    ],
    "id": "garlock-flexseal-sw",
    "name": "Garlock FLEXSEAL SW",
    "style": "SW — dạng cơ bản",
    "construction_types": [
      "Basic"
    ],
    "filler_materials": [
      "Graphite",
      "PTFE",
      "THERMa-PUR theo cấu hình"
    ],
    "temp_min_c": -200,
    "temp_max_c": 1093,
    "standards": [
      "Theo kích thước đặt hàng"
    ],
    "features": [
      "Phần tử quấn xoắn không vòng"
    ],
    "applications": [
      "Tongue-and-groove",
      "Male-and-female",
      "Thiết bị phi tiêu chuẩn"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "Garlock",
    "country": "Hoa Kỳ (USA)",
    "family": "FLEXSEAL",
    "flange_standards": [
      "ASME B16.20",
      "ASME B16.5",
      "API 605",
      "ASME B16.47 Series A & B",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500"
    ],
    "winding_materials": [
      "304 SS",
      "316L SS",
      "321 SS",
      "347 SS",
      "Inconel 600/625",
      "Monel 400",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Thép carbon sơn bảo vệ",
      "Thép không gỉ 304/316L theo cấu hình",
      "Hợp kim đặc biệt theo yêu cầu"
    ],
    "size_range": "NPS 1/2–24 theo ASME; kích thước phi tiêu chuẩn đến 60 in và lớn hơn",
    "pressure_max_bar": 250,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "garlock-flexseal",
      "garlock-spec"
    ],
    "id": "garlock-flexseal-swi",
    "name": "Garlock FLEXSEAL SWI",
    "style": "SWI — vòng trong",
    "construction_types": [
      "Vòng trong (Inner ring)"
    ],
    "filler_materials": [
      "Graphite",
      "PTFE",
      "THERMa-PUR theo cấu hình"
    ],
    "temp_min_c": -200,
    "temp_max_c": 1093,
    "standards": [
      "Theo kích thước đặt hàng"
    ],
    "features": [
      "Vòng trong kim loại",
      "Không có vòng định tâm ngoài"
    ],
    "applications": [
      "Tongue-and-groove",
      "Male-and-female"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "Garlock",
    "country": "Hoa Kỳ (USA)",
    "family": "FLEXSEAL",
    "flange_standards": [
      "ASME B16.20",
      "ASME B16.5",
      "API 605",
      "ASME B16.47 Series A & B",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500"
    ],
    "winding_materials": [
      "304 SS",
      "316L SS",
      "321 SS",
      "347 SS",
      "Inconel 600/625",
      "Monel 400",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Thép carbon sơn bảo vệ",
      "Thép không gỉ 304/316L theo cấu hình",
      "Hợp kim đặc biệt theo yêu cầu"
    ],
    "size_range": "NPS 1/2–24 theo ASME; kích thước phi tiêu chuẩn đến 60 in và lớn hơn",
    "pressure_max_bar": 250,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "garlock-flexseal",
      "garlock-edge"
    ],
    "id": "garlock-edge",
    "name": "Garlock EDGE",
    "style": "RWI tăng cường kiểm soát phát thải",
    "construction_types": [
      "Vòng trong + vòng ngoài (IR/OR)"
    ],
    "filler_materials": [
      "Graphite hiệu năng cao"
    ],
    "temp_min_c": -200,
    "temp_max_c": 550,
    "standards": [
      "ASME B16.20"
    ],
    "features": [
      "STABL-LOCK inner wrap",
      "Lỗ thoát trên vòng ngoài"
    ],
    "applications": [
      "VOC / phát thải thấp",
      "Nhà máy hóa dầu"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "Garlock",
    "country": "Hoa Kỳ (USA)",
    "family": "FLEXSEAL",
    "flange_standards": [
      "ASME B16.20",
      "ASME B16.5",
      "API 605",
      "ASME B16.47 Series A & B",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500"
    ],
    "winding_materials": [
      "304 SS",
      "316L SS",
      "321 SS",
      "347 SS",
      "Inconel 600/625",
      "Monel 400",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Thép carbon sơn bảo vệ",
      "Thép không gỉ 304/316L theo cấu hình",
      "Hợp kim đặc biệt theo yêu cầu"
    ],
    "size_range": "NPS 1/2–24 theo ASME; kích thước phi tiêu chuẩn đến 60 in và lớn hơn",
    "pressure_max_bar": 250,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "garlock-flexseal",
      "garlock-ule"
    ],
    "id": "garlock-ule",
    "name": "Garlock FLEXSEAL ULE",
    "style": "ULE — Ultra Low Emissions",
    "construction_types": [
      "Vòng trong + vòng ngoài (IR/OR)"
    ],
    "filler_materials": [
      "Graphite hiệu năng cao"
    ],
    "temp_min_c": -200,
    "temp_max_c": 550,
    "standards": [
      "API 6FB",
      "CFET"
    ],
    "features": [
      "Kết quả API 6FB trung bình 1,4 ml/min",
      "CFET 10 ppm"
    ],
    "applications": [
      "Kiểm soát phát thải fugitive",
      "Dịch vụ dễ cháy"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "Garlock",
    "country": "Hoa Kỳ (USA)",
    "family": "FLEXSEAL",
    "flange_standards": [
      "ASME B16.20",
      "ASME B16.5",
      "API 605",
      "ASME B16.47 Series A & B",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500"
    ],
    "winding_materials": [
      "304 SS",
      "316L SS",
      "321 SS",
      "347 SS",
      "Inconel 600/625",
      "Monel 400",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Thép carbon sơn bảo vệ",
      "Thép không gỉ 304/316L theo cấu hình",
      "Hợp kim đặc biệt theo yêu cầu"
    ],
    "size_range": "NPS 1/2–24 theo ASME; kích thước phi tiêu chuẩn đến 60 in và lớn hơn",
    "pressure_max_bar": 250,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "garlock-flexseal",
      "garlock-low-load"
    ],
    "id": "garlock-low-load",
    "name": "Garlock FLEXSEAL Low Load",
    "style": "Low Load — lực siết thấp",
    "construction_types": [
      "Basic",
      "Vòng trong (Inner ring)",
      "Vòng ngoài (Outer ring)",
      "Vòng trong + vòng ngoài (IR/OR)"
    ],
    "filler_materials": [
      "Graphite cấu hình Low Load"
    ],
    "temp_min_c": -200,
    "temp_max_c": 550,
    "standards": [
      "Theo hướng dẫn Garlock GMG"
    ],
    "features": [
      "Giảm lực siết yêu cầu",
      "Phù hợp mặt bích chịu tải hạn chế"
    ],
    "applications": [
      "Mặt bích chịu tải thấp",
      "Thiết bị cần mô men siết nhỏ"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "Garlock",
    "country": "Hoa Kỳ (USA)",
    "family": "FLEXSEAL",
    "flange_standards": [
      "ASME B16.20",
      "ASME B16.5",
      "API 605",
      "ASME B16.47 Series A & B",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500"
    ],
    "winding_materials": [
      "304 SS",
      "316L SS",
      "321 SS",
      "347 SS",
      "Inconel 600/625",
      "Monel 400",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Thép carbon sơn bảo vệ",
      "Thép không gỉ 304/316L theo cấu hình",
      "Hợp kim đặc biệt theo yêu cầu"
    ],
    "size_range": "NPS 1/2–24 theo ASME; kích thước phi tiêu chuẩn đến 60 in và lớn hơn",
    "pressure_max_bar": 250,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "garlock-flexseal",
      "garlock-thermapur"
    ],
    "id": "garlock-thermapur-rwi",
    "name": "Garlock FLEXSEAL THERMa-PUR™ RWI",
    "style": "THERMa-PUR RWI — Chịu nhiệt độ cực hạn 1000°C chống oxy hóa",
    "construction_types": [
      "Vòng trong + vòng ngoài (IR/OR)"
    ],
    "filler_materials": [
      "THERMa-PUR™ độc quyền của Garlock"
    ],
    "temp_min_c": -200,
    "temp_max_c": 1000,
    "standards": [
      "ASME B16.20",
      "API 6FB",
      "ISO 15848-1"
    ],
    "features": [
      "Chịu nhiệt độ làm việc liên tục 1000°C (1832°F) không bị oxy hóa như than chì",
      "Độ đàn hồi cơ học bền bỉ qua hàng ngàn chu kỳ nhiệt",
      "Kháng hóa chất ăn mòn mạnh và khí cháy"
    ],
    "applications": [
      "Khí thải tuabin khí",
      "Khí nóng nhiệt độ cực cao",
      "Phân xưởng cracking hydrocacbon",
      "Lò đốt và lò hơi quá nhiệt"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "Garlock",
    "country": "Hoa Kỳ (USA)",
    "family": "FLEXSEAL",
    "flange_standards": [
      "ASME B16.20",
      "ASME B16.5",
      "API 605",
      "ASME B16.47 Series A & B",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500"
    ],
    "winding_materials": [
      "304 SS",
      "316L SS",
      "321 SS",
      "347 SS",
      "Inconel 600/625",
      "Monel 400",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Thép carbon sơn bảo vệ",
      "Thép không gỉ 304/316L theo cấu hình",
      "Hợp kim đặc biệt theo yêu cầu"
    ],
    "size_range": "NPS 1/2–24 theo ASME; kích thước phi tiêu chuẩn đến 60 in và lớn hơn",
    "pressure_max_bar": 250,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "garlock-flexseal",
      "garlock-heat-shield"
    ],
    "id": "garlock-flexseal-heatshield",
    "name": "Garlock FLEXSEAL Heat Shield",
    "style": "Heat Shield — Kết cấu lõi Graphite bọc lớp Mica chống oxy hóa",
    "construction_types": [
      "Vòng trong + vòng ngoài (IR/OR)"
    ],
    "filler_materials": [
      "Graphite + lớp bọc Mica tản nhiệt"
    ],
    "temp_min_c": -200,
    "temp_max_c": 815,
    "standards": [
      "ASME B16.20",
      "API 607"
    ],
    "features": [
      "Lớp Mica bên ngoài ngăn oxy tiếp xúc với lõi than chì",
      "Kéo dài tuổi thọ gioăng lên gấp 3 lần ở nhiệt độ trên 450°C",
      "Tiết kiệm chi phí bảo trì đường ống lò hơi"
    ],
    "applications": [
      "Khí lò đốt",
      "Khí xả buồng đốt",
      "Hydrocarbon nhiệt độ cao",
      "Hơi nước quá nhiệt"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "VALQUA",
    "country": "Nhật Bản (Japan)",
    "family": "VALQUA Spiral Wound",
    "flange_standards": [
      "JIS B 2220 / JIS B 2404",
      "JPI / ANSI",
      "ASME B16.20",
      "MSS SP-44",
      "Kích thước thiết bị phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "JIS 10K",
      "JIS 16K",
      "JIS 20K",
      "JIS 30K",
      "JIS 40K",
      "JIS 63K",
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500"
    ],
    "winding_materials": [
      "SUS304 / 304L",
      "SUS316 / 316L",
      "SUS321 / 347",
      "Titanium",
      "Nickel",
      "Monel"
    ],
    "ring_materials": [
      "Thép carbon (chỉ vòng ngoài)",
      "Thép không gỉ SUS304/SUS316",
      "Titanium / Nickel / Monel"
    ],
    "size_range": "JIS DN 10–400; phi tiêu chuẩn ID 10–4000 mm",
    "pressure_max_bar": 300,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "valqua-category",
      "valqua-series",
      "valqua-limits"
    ],
    "id": "valqua-6590",
    "name": "VALQUA BLACKTIGHT 6590 Series",
    "style": "BLACKTIGHT — filler graphite",
    "construction_types": [
      "Basic",
      "Vòng trong (Inner ring)",
      "Vòng ngoài (Outer ring)",
      "Vòng trong + vòng ngoài (IR/OR)"
    ],
    "filler_materials": [
      "VALQUAFOIL graphite"
    ],
    "temp_min_c": -200,
    "temp_max_c": 600,
    "standards": [
      "JIS B 2404",
      "JPI 7S-41",
      "ASME B16.20"
    ],
    "features": [
      "Khả năng làm kín khí cao",
      "Phù hợp dải nhiệt độ rộng",
      "Dòng than chì chủ lực"
    ],
    "applications": [
      "Hơi nước quá nhiệt",
      "Khí đốt",
      "Hydrocarbon",
      "Dịch vụ lạnh sâu LNG/LPG"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "VALQUA",
    "country": "Nhật Bản (Japan)",
    "family": "VALQUA Spiral Wound",
    "flange_standards": [
      "JIS B 2220 / JIS B 2404",
      "JPI / ANSI",
      "ASME B16.20",
      "MSS SP-44",
      "Kích thước thiết bị phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "JIS 10K",
      "JIS 16K",
      "JIS 20K",
      "JIS 30K",
      "JIS 40K",
      "JIS 63K",
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500"
    ],
    "winding_materials": [
      "SUS304 / 304L",
      "SUS316 / 316L",
      "SUS321 / 347",
      "Titanium",
      "Nickel",
      "Monel"
    ],
    "ring_materials": [
      "Thép carbon (chỉ vòng ngoài)",
      "Thép không gỉ SUS304/SUS316",
      "Titanium / Nickel / Monel"
    ],
    "size_range": "JIS DN 10–400; phi tiêu chuẩn ID 10–4000 mm",
    "pressure_max_bar": 300,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "valqua-category",
      "valqua-series",
      "valqua-limits"
    ],
    "id": "valqua-7590",
    "name": "VALQUA WHITETIGHT 7590 Series",
    "style": "WHITETIGHT — filler PTFE",
    "construction_types": [
      "Basic",
      "Vòng trong (Inner ring)",
      "Vòng ngoài (Outer ring)",
      "Vòng trong + vòng ngoài (IR/OR)"
    ],
    "filler_materials": [
      "VALFLON PTFE"
    ],
    "temp_min_c": -200,
    "temp_max_c": 300,
    "standards": [
      "JIS B 2404",
      "JPI 7S-41",
      "ASME B16.20"
    ],
    "features": [
      "Kháng hóa chất toàn diện",
      "Không làm nhiễm bẩn môi chất"
    ],
    "applications": [
      "Axit ăn mòn mạnh",
      "Kiềm",
      "Dược phẩm & hóa chất tinh khiết"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "VALQUA",
    "country": "Nhật Bản (Japan)",
    "family": "VALQUA Spiral Wound",
    "flange_standards": [
      "JIS B 2220 / JIS B 2404",
      "JPI / ANSI",
      "ASME B16.20",
      "MSS SP-44",
      "Kích thước thiết bị phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "JIS 10K",
      "JIS 16K",
      "JIS 20K",
      "JIS 30K",
      "JIS 40K",
      "JIS 63K",
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500"
    ],
    "winding_materials": [
      "SUS304 / 304L",
      "SUS316 / 316L",
      "SUS321 / 347",
      "Titanium",
      "Nickel",
      "Monel"
    ],
    "ring_materials": [
      "Thép carbon (chỉ vòng ngoài)",
      "Thép không gỉ SUS304/SUS316",
      "Titanium / Nickel / Monel"
    ],
    "size_range": "JIS DN 10–400; phi tiêu chuẩn ID 10–4000 mm",
    "pressure_max_bar": 300,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "valqua-category",
      "valqua-series",
      "valqua-limits"
    ],
    "id": "valqua-8590",
    "name": "VALQUA CLEANTIGHT 8590 Series",
    "style": "CLEANTIGHT — không amiăng",
    "construction_types": [
      "Basic",
      "Vòng trong (Inner ring)",
      "Vòng ngoài (Outer ring)",
      "Vòng trong + vòng ngoài (IR/OR)"
    ],
    "filler_materials": [
      "Giấy vô cơ không amiăng"
    ],
    "temp_min_c": -200,
    "temp_max_c": 500,
    "standards": [
      "JIS B 2404",
      "JPI 7S-41",
      "ASME B16.20"
    ],
    "features": [
      "Dòng làm kín đa dụng sạch",
      "Phù hợp tiêu chuẩn công nghiệp Nhật Bản"
    ],
    "applications": [
      "Dầu công nghiệp",
      "Khí",
      "Hơi nước bão hòa"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "VALQUA",
    "country": "Nhật Bản (Japan)",
    "family": "VALQUA Spiral Wound",
    "flange_standards": [
      "JIS B 2220 / JIS B 2404",
      "JPI / ANSI",
      "ASME B16.20",
      "MSS SP-44",
      "Kích thước thiết bị phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "JIS 10K",
      "JIS 16K",
      "JIS 20K",
      "JIS 30K",
      "JIS 40K",
      "JIS 63K",
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500"
    ],
    "winding_materials": [
      "SUS304 / 304L",
      "SUS316 / 316L",
      "SUS321 / 347",
      "Titanium",
      "Nickel",
      "Monel"
    ],
    "ring_materials": [
      "Thép carbon (chỉ vòng ngoài)",
      "Thép không gỉ SUS304/SUS316",
      "Titanium / Nickel / Monel"
    ],
    "size_range": "JIS DN 10–400; phi tiêu chuẩn ID 10–4000 mm",
    "pressure_max_bar": 300,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "valqua-category",
      "valqua-series",
      "valqua-limits"
    ],
    "id": "valqua-m590",
    "name": "VALQUA M590 Series",
    "style": "Mica — nhiệt độ rất cao",
    "construction_types": [
      "Basic",
      "Vòng trong (Inner ring)",
      "Vòng ngoài (Outer ring)",
      "Vòng trong + vòng ngoài (IR/OR)"
    ],
    "filler_materials": [
      "Mica tape"
    ],
    "temp_min_c": -200,
    "temp_max_c": 750,
    "standards": [
      "JIS B 2404",
      "Theo catalogue VALQUA"
    ],
    "features": [
      "Chịu nhiệt độ cao hơn graphite trong môi trường oxy hóa",
      "Dùng cho khí xả và lò công nghiệp"
    ],
    "applications": [
      "Khí xả nhiệt độ cao",
      "Khí lò nung",
      "Thiết bị nhiệt cao"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "TAEHWA",
    "country": "Hàn Quốc (South Korea)",
    "family": "TH4060 Series",
    "flange_standards": [
      "JIS B2404",
      "JPI 7S-41",
      "ASME B16.20",
      "EN 1514-2",
      "KS B 1538",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "JIS 10K",
      "JIS 16K",
      "JIS 20K",
      "JIS 30K",
      "JIS 40K",
      "JIS 63K",
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 100",
      "PN 250"
    ],
    "winding_materials": [
      "SUS304",
      "SUS316L",
      "SUS321",
      "SUS347",
      "Inconel 600/625",
      "Monel 400",
      "Hastelloy C276"
    ],
    "ring_materials": [
      "Không vòng (Basic style)"
    ],
    "size_range": "DN 10–DN 2000 mm (NPS 1/2–60 in); nhận gia công phi tiêu chuẩn",
    "pressure_max_bar": 300,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "taehwa-catalog-swg"
    ],
    "id": "taehwa-th4060",
    "name": "TaeHwa TH4060 (Basic Type)",
    "style": "TH4060 — Dạng quấn cơ bản không vòng (Basic)",
    "construction_types": [
      "Basic"
    ],
    "filler_materials": [
      "Flexible Graphite",
      "PTFE",
      "Non-Asbestos"
    ],
    "temp_min_c": -200,
    "temp_max_c": 550,
    "standards": [
      "JIS B2404",
      "JPI 7S-41",
      "ASME B16.20",
      "KS B 1538"
    ],
    "features": [
      "Dạng cơ bản chữ V độ đàn hồi hồi phục cao",
      "Chuyên dụng cho mặt bích rãnh âm dương (tongue & groove, male & female)",
      "Khả năng bù trừ khe hở và biến thiên nhiệt áp tuyệt vời"
    ],
    "applications": [
      "Mặt bích tongue & groove",
      "Mặt bích male & female",
      "Nắp van và bồn áp lực cao"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "TAEHWA",
    "country": "Hàn Quốc (South Korea)",
    "family": "TH4060 Series",
    "flange_standards": [
      "JIS B2404",
      "JPI 7S-41",
      "ASME B16.20",
      "EN 1514-2",
      "KS B 1538",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "JIS 10K",
      "JIS 16K",
      "JIS 20K",
      "JIS 30K",
      "JIS 40K",
      "JIS 63K",
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 100",
      "PN 250"
    ],
    "winding_materials": [
      "SUS304",
      "SUS316L",
      "SUS321",
      "SUS347",
      "Inconel 600/625",
      "Monel 400",
      "Hastelloy C276"
    ],
    "ring_materials": [
      "Vòng trong SUS304",
      "Vòng trong SUS316L"
    ],
    "size_range": "DN 10–DN 2000 mm (NPS 1/2–60 in); nhận gia công phi tiêu chuẩn",
    "pressure_max_bar": 300,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "taehwa-catalog-swg"
    ],
    "id": "taehwa-th4061",
    "name": "TaeHwa TH4061 (With Inner Ring Type)",
    "style": "TH4061 — Tích hợp vòng trong bảo vệ mép (Inner Ring)",
    "construction_types": [
      "Vòng trong (Inner ring)"
    ],
    "filler_materials": [
      "Flexible Graphite",
      "PTFE"
    ],
    "temp_min_c": -200,
    "temp_max_c": 550,
    "standards": [
      "JIS B2404",
      "JPI 7S-41",
      "ASME B16.20",
      "EN 1514-2"
    ],
    "features": [
      "Vòng trong kim loại ngăn ngừa hiện tượng lún xệ vào lòng ống",
      "Giảm dòng xoáy rối và xói mòn phần tử làm kín",
      "Đặc biệt hiệu quả cho mặt bích phẳng âm dương và rãnh van"
    ],
    "applications": [
      "Hơi nước quá nhiệt",
      "Khí hydro",
      "Hydrocarbon",
      "Dầu truyền nhiệt"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "TAEHWA",
    "country": "Hàn Quốc (South Korea)",
    "family": "TH4060 Series",
    "flange_standards": [
      "JIS B2404",
      "JPI 7S-41",
      "ASME B16.20",
      "EN 1514-2",
      "KS B 1538",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "JIS 10K",
      "JIS 16K",
      "JIS 20K",
      "JIS 30K",
      "JIS 40K",
      "JIS 63K",
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 100",
      "PN 250"
    ],
    "winding_materials": [
      "SUS304",
      "SUS316L",
      "SUS321",
      "SUS347",
      "Inconel 600/625",
      "Monel 400",
      "Hastelloy C276"
    ],
    "ring_materials": [
      "Thép carbon mạ chống rỉ",
      "SUS304",
      "SUS316L"
    ],
    "size_range": "DN 10–DN 2000 mm (NPS 1/2–60 in); nhận gia công phi tiêu chuẩn",
    "pressure_max_bar": 300,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "taehwa-catalog-swg"
    ],
    "id": "taehwa-th4062",
    "name": "TaeHwa TH4062 (With Outer Ring Type)",
    "style": "TH4062 — Tích hợp vòng định tâm ngoài (Outer Ring)",
    "construction_types": [
      "Vòng ngoài (Outer ring)"
    ],
    "filler_materials": [
      "Flexible Graphite",
      "PTFE",
      "Non-Asbestos"
    ],
    "temp_min_c": -200,
    "temp_max_c": 550,
    "standards": [
      "JIS B2404",
      "JPI 7S-41",
      "ASME B16.20",
      "EN 1514-2"
    ],
    "features": [
      "Vòng ngoài tựa vào vòng bu-lông giúp lắp đặt căn tâm chính xác",
      "Cữ chặn chống ép quá lực cho mặt bích Raised Face (RF) và Flat Face (FF)",
      "Dòng thông dụng kinh tế trong bảo dưỡng công nghiệp"
    ],
    "applications": [
      "Nước cấp nồi hơi",
      "Hơi nước",
      "Dầu DO/FO",
      "Khí nén",
      "Hóa chất thông dụng"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "TAEHWA",
    "country": "Hàn Quốc (South Korea)",
    "family": "TH4060 Series",
    "flange_standards": [
      "JIS B2404",
      "JPI 7S-41",
      "ASME B16.20",
      "EN 1514-2",
      "KS B 1538",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "JIS 10K",
      "JIS 16K",
      "JIS 20K",
      "JIS 30K",
      "JIS 40K",
      "JIS 63K",
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 100",
      "PN 250"
    ],
    "winding_materials": [
      "SUS304",
      "SUS316L",
      "SUS321",
      "SUS347",
      "Inconel 600/625",
      "Monel 400",
      "Hastelloy C276"
    ],
    "ring_materials": [
      "Vòng ngoài Thép carbon / SUS304 / SUS316L",
      "Vòng trong SUS304 / SUS316L"
    ],
    "size_range": "DN 10–DN 2000 mm (NPS 1/2–60 in); nhận gia công phi tiêu chuẩn",
    "pressure_max_bar": 300,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "taehwa-catalog-swg"
    ],
    "id": "taehwa-th4063",
    "name": "TaeHwa TH4063 (Inner & Outer Ring Type)",
    "style": "TH4063 — Vòng trong và vòng ngoài định tâm (IR/OR Full Style)",
    "construction_types": [
      "Vòng trong + vòng ngoài (IR/OR)"
    ],
    "filler_materials": [
      "Flexible Graphite",
      "PTFE"
    ],
    "temp_min_c": -200,
    "temp_max_c": 550,
    "standards": [
      "JIS B2404",
      "JPI 7S-41",
      "ASME B16.20",
      "EN 1514-2",
      "KS B 1538"
    ],
    "features": [
      "Cấu hình an toàn cao nhất: vòng trong bảo vệ mép, vòng ngoài định tâm vững chắc",
      "Được chỉ định bắt buộc trong ASME B16.20 cho Class 900 trở lên",
      "Chịu áp lực cực cao và biến đổi nhiệt độ tải trọng liên tục"
    ],
    "applications": [
      "Hơi nước quá nhiệt",
      "Khí gas áp lực cao",
      "Hydrocarbon",
      "Hóa chất lọc dầu",
      "Dầu bôi trơn"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "TAEHWA",
    "country": "Hàn Quốc (South Korea)",
    "family": "TH4060 Series",
    "flange_standards": [
      "JIS B2404",
      "JPI 7S-41",
      "ASME B16.20",
      "EN 1514-2",
      "KS B 1538",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "JIS 10K",
      "JIS 16K",
      "JIS 20K",
      "JIS 30K",
      "JIS 40K",
      "JIS 63K",
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 100",
      "PN 250"
    ],
    "winding_materials": [
      "SUS304",
      "SUS316L",
      "SUS321",
      "SUS347",
      "Inconel 600/625",
      "Monel 400",
      "Hastelloy C276"
    ],
    "ring_materials": [
      "Vòng ngoài Thép carbon / SUS304",
      "Vòng trong SUS316L / SUS347"
    ],
    "size_range": "DN 10–DN 2000 mm (NPS 1/2–60 in); nhận gia công phi tiêu chuẩn",
    "pressure_max_bar": 300,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "taehwa-catalog-swg"
    ],
    "id": "taehwa-th4064-fsg",
    "name": "TaeHwa TH4064 FSG (Fire Safe Spiral Wound Gasket)",
    "style": "TH4064 FSG — Gioăng xoắn chống cháy kết hợp Mica & Graphite chịu nhiệt 700°C",
    "construction_types": [
      "Vòng trong + vòng ngoài (IR/OR)"
    ],
    "filler_materials": [
      "Lớp đệm kép Flexible Graphite + Mica"
    ],
    "temp_min_c": -200,
    "temp_max_c": 700,
    "standards": [
      "API 607",
      "ASME B16.20",
      "TDS TaeHwa Kalpa Seal"
    ],
    "features": [
      "Lớp Mica bảo vệ than chì khỏi bị oxy hóa ở nhiệt độ cao đến 700°C",
      "Đạt chuẩn an toàn chống cháy API 607 After Fire Test",
      "Hệ số siết m=3.00, y=25.0 MPa, làm kín tin cậy trong điều kiện sốc nhiệt"
    ],
    "applications": [
      "Bao hơi lò nhiệt điện",
      "Hydrocarbon phân xưởng hydro",
      "Khí xả ống xả tuabin",
      "Dầu nóng nhiệt độ cao"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "KUKIL INNOT",
    "country": "Hàn Quốc (South Korea)",
    "family": "KIG Series",
    "flange_standards": [
      "ASME B16.20",
      "KS B 1538",
      "JIS B 2404",
      "DIN EN 1514-2",
      "TEMA",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "KS 10K",
      "KS 20K",
      "KS 30K",
      "KS 40K",
      "JIS 10K",
      "JIS 16K",
      "JIS 20K",
      "JIS 30K",
      "JIS 40K",
      "JIS 63K",
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 100",
      "PN 250"
    ],
    "winding_materials": [
      "STS304",
      "STS316L",
      "STS321",
      "Monel 400",
      "Inconel 625",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Không vòng (Basic element)"
    ],
    "size_range": "DN 15–DN 2500 mm (NPS 1/2–60 in); nhận gia công theo bản vẽ TEMA bồn trao đổi nhiệt",
    "pressure_max_bar": 300,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "kukil-innot-swg"
    ],
    "id": "kukil-kig-100",
    "name": "KUKIL INNOT KIG-100 (Basic Type)",
    "style": "KIG-100 — Dạng cơ bản không vòng quấn chữ V",
    "construction_types": [
      "Basic"
    ],
    "filler_materials": [
      "Expanded Graphite",
      "PTFE",
      "Non-Asbestos"
    ],
    "temp_min_c": -200,
    "temp_max_c": 550,
    "standards": [
      "ASME B16.20",
      "KS B 1538",
      "JIS B 2404",
      "ISO 9001",
      "ISO 14001"
    ],
    "features": [
      "Thiết kế chữ V đàn hồi hồi phục tốt",
      "Thích hợp lắp cho nắp van, bồn áp lực và mặt bích âm dương",
      "Độ tinh khiết than chì > 99% chống rò rỉ khí"
    ],
    "applications": [
      "Hơi nước",
      "Khí đốt",
      "Hydrocarbon",
      "Hóa chất trung tính",
      "Nước lò hơi"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "KUKIL INNOT",
    "country": "Hàn Quốc (South Korea)",
    "family": "KIG Series",
    "flange_standards": [
      "ASME B16.20",
      "KS B 1538",
      "JIS B 2404",
      "DIN EN 1514-2",
      "TEMA",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "KS 10K",
      "KS 20K",
      "KS 30K",
      "KS 40K",
      "JIS 10K",
      "JIS 16K",
      "JIS 20K",
      "JIS 30K",
      "JIS 40K",
      "JIS 63K",
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 100",
      "PN 250"
    ],
    "winding_materials": [
      "STS304",
      "STS316L",
      "STS321",
      "Monel 400",
      "Inconel 625",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Vòng trong STS304",
      "Vòng trong STS316L",
      "Vòng trong Monel"
    ],
    "size_range": "DN 15–DN 2500 mm (NPS 1/2–60 in); nhận gia công theo bản vẽ TEMA bồn trao đổi nhiệt",
    "pressure_max_bar": 300,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "kukil-innot-swg"
    ],
    "id": "kukil-kig-200",
    "name": "KUKIL INNOT KIG-200 (Inner Ring Type)",
    "style": "KIG-200 — Tích hợp vòng trong chống xói mòn lòng ống",
    "construction_types": [
      "Vòng trong (Inner ring)"
    ],
    "filler_materials": [
      "Expanded Graphite",
      "PTFE"
    ],
    "temp_min_c": -200,
    "temp_max_c": 550,
    "standards": [
      "ASME B16.20",
      "KS B 1538",
      "JIS B 2404"
    ],
    "features": [
      "Vòng trong kim loại ngăn ngừa hiện tượng lún sụp hướng tâm (inward buckling)",
      "Bảo vệ các mép cuốn trước dòng lưu chất vận tốc cao",
      "Giảm thiểu lắng đọng cặn trong khe hở mặt bích"
    ],
    "applications": [
      "Khí hydro",
      "Hơi nước bão hòa / quá nhiệt",
      "Dầu nóng",
      "Dung môi"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "KUKIL INNOT",
    "country": "Hàn Quốc (South Korea)",
    "family": "KIG Series",
    "flange_standards": [
      "ASME B16.20",
      "KS B 1538",
      "JIS B 2404",
      "DIN EN 1514-2",
      "TEMA",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "KS 10K",
      "KS 20K",
      "KS 30K",
      "KS 40K",
      "JIS 10K",
      "JIS 16K",
      "JIS 20K",
      "JIS 30K",
      "JIS 40K",
      "JIS 63K",
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 100",
      "PN 250"
    ],
    "winding_materials": [
      "STS304",
      "STS316L",
      "STS321",
      "Monel 400",
      "Inconel 625",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Thép carbon mạ kẽm",
      "STS304",
      "STS316L"
    ],
    "size_range": "DN 15–DN 2500 mm (NPS 1/2–60 in); nhận gia công theo bản vẽ TEMA bồn trao đổi nhiệt",
    "pressure_max_bar": 300,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "kukil-innot-swg"
    ],
    "id": "kukil-kig-300",
    "name": "KUKIL INNOT KIG-300 (Outer Centering Ring Type)",
    "style": "KIG-300 — Tích hợp vòng ngoài định tâm bu-lông",
    "construction_types": [
      "Vòng ngoài (Outer ring)"
    ],
    "filler_materials": [
      "Expanded Graphite",
      "PTFE",
      "Non-Asbestos"
    ],
    "temp_min_c": -200,
    "temp_max_c": 550,
    "standards": [
      "ASME B16.20",
      "KS B 1538",
      "JIS B 2404"
    ],
    "features": [
      "Định vị tâm bu-lông chính xác và nhanh chóng khi thi công lắp đặt",
      "Vòng ngoài đóng vai trò giới hạn lực ép, bảo vệ phần tử quấn không bị biến dạng quá mức",
      "Lựa chọn tiêu chuẩn cho các mối nối mặt bích Raised Face (RF)"
    ],
    "applications": [
      "Nước",
      "Dầu",
      "Khí nén",
      "Hơi nước bão hòa",
      "Hóa chất công nghiệp"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "KUKIL INNOT",
    "country": "Hàn Quốc (South Korea)",
    "family": "KIG Series",
    "flange_standards": [
      "ASME B16.20",
      "KS B 1538",
      "JIS B 2404",
      "DIN EN 1514-2",
      "TEMA",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "KS 10K",
      "KS 20K",
      "KS 30K",
      "KS 40K",
      "JIS 10K",
      "JIS 16K",
      "JIS 20K",
      "JIS 30K",
      "JIS 40K",
      "JIS 63K",
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 100",
      "PN 250"
    ],
    "winding_materials": [
      "STS304",
      "STS316L",
      "STS321",
      "Monel 400",
      "Inconel 625",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Vòng ngoài Thép carbon / STS304 / STS316L",
      "Vòng trong STS304 / STS316L"
    ],
    "size_range": "DN 15–DN 2500 mm (NPS 1/2–60 in); nhận gia công theo bản vẽ TEMA bồn trao đổi nhiệt",
    "pressure_max_bar": 300,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "kukil-innot-swg"
    ],
    "id": "kukil-kig-400",
    "name": "KUKIL INNOT KIG-400 (Inner & Outer Ring Type)",
    "style": "KIG-400 — Vòng trong và vòng ngoài định tâm (Full Style)",
    "construction_types": [
      "Vòng trong + vòng ngoài (IR/OR)"
    ],
    "filler_materials": [
      "Expanded Graphite",
      "PTFE",
      "Mica"
    ],
    "temp_min_c": -200,
    "temp_max_c": 550,
    "standards": [
      "ASME B16.20",
      "API 607 Fire-Safe",
      "KS B 1538",
      "JIS B 2404"
    ],
    "features": [
      "Dòng sản phẩm xuất khẩu chủ lực cho các dự án lọc dầu & đóng tàu quốc tế",
      "Đạt chuẩn kiểm định độ kín chống rò rỉ khắt khe nhất",
      "Vòng trong ngăn chặn xói mòn và bung sợi, vòng ngoài định tâm và khống chế độ nén tối ưu"
    ],
    "applications": [
      "Hơi nước quá nhiệt",
      "Khí gas áp suất cao",
      "Hydrocarbon",
      "Hóa chất độc hại / dễ cháy",
      "Dầu nhiệt"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "KUKIL INNOT",
    "country": "Hàn Quốc (South Korea)",
    "family": "KIG Series",
    "flange_standards": [
      "ASME B16.20",
      "KS B 1538",
      "JIS B 2404",
      "DIN EN 1514-2",
      "TEMA",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "KS 10K",
      "KS 20K",
      "KS 30K",
      "KS 40K",
      "JIS 10K",
      "JIS 16K",
      "JIS 20K",
      "JIS 30K",
      "JIS 40K",
      "JIS 63K",
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 100",
      "PN 250"
    ],
    "winding_materials": [
      "STS304",
      "STS316L",
      "STS321",
      "Monel 400",
      "Inconel 625",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Vòng ngoài Thép carbon / STS304",
      "Vòng trong và vách ngăn STS304 / STS316L"
    ],
    "size_range": "DN 15–DN 2500 mm (NPS 1/2–60 in); nhận gia công theo bản vẽ TEMA bồn trao đổi nhiệt",
    "pressure_max_bar": 200,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "kukil-innot-swg"
    ],
    "id": "kukil-kig-500",
    "name": "KUKIL INNOT KIG-500 / KIG-HE (Heat Exchanger Gasket with Ribs)",
    "style": "KIG-500 — Gioăng xoắn có vách ngăn dòng cho bồn trao đổi nhiệt",
    "construction_types": [
      "Theo thiết kế đặc biệt",
      "Vòng trong + vòng ngoài (IR/OR)"
    ],
    "filler_materials": [
      "Expanded Graphite",
      "PTFE"
    ],
    "temp_min_c": -200,
    "temp_max_c": 650,
    "standards": [
      "TEMA",
      "ASME B16.20",
      "KS B 1538"
    ],
    "features": [
      "Hàn các vách ngăn phân khoang (pass partition ribs) chính xác theo thiết kế bồn trao đổi nhiệt",
      "Ngăn chặn tuyệt đối hiện tượng rò rỉ ngắn mạch giữa các khoang dòng chảy",
      "Chịu sốc nhiệt chu kỳ trong vận hành trao đổi nhiệt công nghiệp"
    ],
    "applications": [
      "Nước làm mát",
      "Dầu trao đổi nhiệt",
      "Hơi nước ngưng tụ",
      "Hóa chất xử lý nhiệt"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "Ningbo Sunwell",
    "country": "Trung Quốc (China)",
    "family": "SUNWELL SW600 Series",
    "flange_standards": [
      "ASME B16.20",
      "EN 1514-2",
      "DIN 2690",
      "JIS B2404",
      "HG/T 20610",
      "BS 3381",
      "TEMA",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 10",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 64",
      "PN 100",
      "PN 160",
      "PN 250",
      "JIS 10K",
      "JIS 16K",
      "JIS 20K",
      "JIS 30K",
      "JIS 40K",
      "JIS 63K"
    ],
    "winding_materials": [
      "SS304",
      "SS304L",
      "SS316",
      "SS316L",
      "SS321",
      "Monel 400",
      "Inconel 600/625",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Không vòng (Gasket element only)"
    ],
    "size_range": "DN 10–DN 3000 mm (NPS 1/2–80 in); nhận gia công vách ngăn TEMA theo bản vẽ",
    "pressure_max_bar": 300,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "sunwel-sw600-catalog"
    ],
    "id": "sunwel-sw600-r",
    "name": "Ningbo Sunwell SW600-R (Basic Style)",
    "style": "SW600-R — Dạng cơ bản không vòng (Basic Spiral Wound)",
    "construction_types": [
      "Basic"
    ],
    "filler_materials": [
      "Flexible Graphite",
      "PTFE",
      "Non-Asbestos",
      "Mica"
    ],
    "temp_min_c": -200,
    "temp_max_c": 550,
    "standards": [
      "ASME B16.20",
      "ISO 9001",
      "CE / PED",
      "API 6A"
    ],
    "features": [
      "Đệm quấn hình chữ V dập sóng chính xác cao",
      "Phù hợp cho mặt bích âm dương (Tongue & Groove, Male & Female)",
      "Kích thước linh hoạt từ DN 10 đến DN 3000 mm"
    ],
    "applications": [
      "Hơi nước",
      "Dầu mỏ",
      "Khí hóa lỏng",
      "Nước",
      "Hóa chất hữu cơ"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "Ningbo Sunwell",
    "country": "Trung Quốc (China)",
    "family": "SUNWELL SW600 Series",
    "flange_standards": [
      "ASME B16.20",
      "EN 1514-2",
      "DIN 2690",
      "JIS B2404",
      "HG/T 20610",
      "BS 3381",
      "TEMA",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 10",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 64",
      "PN 100",
      "PN 160",
      "PN 250",
      "JIS 10K",
      "JIS 16K",
      "JIS 20K",
      "JIS 30K",
      "JIS 40K",
      "JIS 63K"
    ],
    "winding_materials": [
      "SS304",
      "SS304L",
      "SS316",
      "SS316L",
      "SS321",
      "Monel 400",
      "Inconel 600/625",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Vòng trong SS304",
      "Vòng trong SS316L"
    ],
    "size_range": "DN 10–DN 3000 mm (NPS 1/2–80 in); nhận gia công vách ngăn TEMA theo bản vẽ",
    "pressure_max_bar": 300,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "sunwel-sw600-catalog"
    ],
    "id": "sunwel-sw600-ir",
    "name": "Ningbo Sunwell SW600-IR (With Inner Ring)",
    "style": "SW600-IR — Tích hợp vòng trong chống xói mòn và dòng xoáy",
    "construction_types": [
      "Vòng trong (Inner ring)"
    ],
    "filler_materials": [
      "Flexible Graphite",
      "PTFE"
    ],
    "temp_min_c": -200,
    "temp_max_c": 550,
    "standards": [
      "ASME B16.20",
      "ISO 9001",
      "CE"
    ],
    "features": [
      "Vòng trong bằng thép không gỉ nguyên khối ngăn ngừa hiện tượng lún sập dải quấn",
      "Giảm ma sát dòng chảy và bảo vệ mép trong phần tử làm kín",
      "Thích hợp cho mặt bích âm dương van và bồn áp lực"
    ],
    "applications": [
      "Hơi nước cao áp",
      "Khí đốt",
      "Dầu nhiên liệu",
      "Hóa chất ăn mòn"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "Ningbo Sunwell",
    "country": "Trung Quốc (China)",
    "family": "SUNWELL SW600 Series",
    "flange_standards": [
      "ASME B16.20",
      "EN 1514-2",
      "DIN 2690",
      "JIS B2404",
      "HG/T 20610",
      "BS 3381",
      "TEMA",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 10",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 64",
      "PN 100",
      "PN 160",
      "PN 250",
      "JIS 10K",
      "JIS 16K",
      "JIS 20K",
      "JIS 30K",
      "JIS 40K",
      "JIS 63K"
    ],
    "winding_materials": [
      "SS304",
      "SS304L",
      "SS316",
      "SS316L",
      "SS321",
      "Monel 400",
      "Inconel 600/625",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Thép carbon mạ kẽm (Zinc plated CS)",
      "Thép carbon sơn bảo vệ",
      "SS304",
      "SS316L"
    ],
    "size_range": "DN 10–DN 3000 mm (NPS 1/2–80 in); nhận gia công vách ngăn TEMA theo bản vẽ",
    "pressure_max_bar": 300,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "sunwel-sw600-catalog"
    ],
    "id": "sunwel-sw600-cg",
    "name": "Ningbo Sunwell SW600-CG (With Centering / Outer Ring)",
    "style": "SW600-CG — Tích hợp vòng ngoài định tâm bu-lông (Centering Ring)",
    "construction_types": [
      "Vòng ngoài (Outer ring)"
    ],
    "filler_materials": [
      "Flexible Graphite",
      "PTFE",
      "Non-Asbestos"
    ],
    "temp_min_c": -200,
    "temp_max_c": 550,
    "standards": [
      "ASME B16.20",
      "ISO 9001",
      "CE / PED"
    ],
    "features": [
      "Vòng ngoài định tâm giúp việc lắp đặt căn chỉnh tâm gioăng trên bích Raised Face nhanh chóng",
      "Chống ép bẹp quá giới hạn cho phần tử quấn khi siết bu-lông",
      "Giải pháp kinh tế phổ biến rộng rãi trong công trình đường ống"
    ],
    "applications": [
      "Nước",
      "Hơi nước bão hòa",
      "Dầu nhờn",
      "Khí nén",
      "Hóa chất công nghiệp"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "Ningbo Sunwell",
    "country": "Trung Quốc (China)",
    "family": "SUNWELL SW600 Series",
    "flange_standards": [
      "ASME B16.20",
      "EN 1514-2",
      "DIN 2690",
      "JIS B2404",
      "HG/T 20610",
      "BS 3381",
      "TEMA",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 10",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 64",
      "PN 100",
      "PN 160",
      "PN 250",
      "JIS 10K",
      "JIS 16K",
      "JIS 20K",
      "JIS 30K",
      "JIS 40K",
      "JIS 63K"
    ],
    "winding_materials": [
      "SS304",
      "SS304L",
      "SS316",
      "SS316L",
      "SS321",
      "Monel 400",
      "Inconel 600/625",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Vòng ngoài Thép carbon / SS304 / SS316L",
      "Vòng trong SS304 / SS316L / Inconel"
    ],
    "size_range": "DN 10–DN 3000 mm (NPS 1/2–80 in); nhận gia công vách ngăn TEMA theo bản vẽ",
    "pressure_max_bar": 300,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "sunwel-sw600-catalog"
    ],
    "id": "sunwel-sw600-cgi",
    "name": "Ningbo Sunwell SW600-CGI (With Inner & Centering Ring)",
    "style": "SW600-CGI — Vòng trong và vòng ngoài định tâm (Full Style)",
    "construction_types": [
      "Vòng trong + vòng ngoài (IR/OR)"
    ],
    "filler_materials": [
      "Flexible Graphite",
      "PTFE",
      "Mica"
    ],
    "temp_min_c": -200,
    "temp_max_c": 550,
    "standards": [
      "ASME B16.20",
      "API 6A",
      "ISO 9001",
      "CE / PED"
    ],
    "features": [
      "Dòng sản phẩm cao cấp và thông dụng nhất của SUNWEL",
      "Vòng trong ngăn chặn dòng xoáy làm bung sợi và chống biến dạng hướng tâm",
      "Vòng ngoài định tâm chính xác và đóng vai trò cữ khống chế lực nén",
      "Đạt chuẩn chống rò rỉ khắt khe cho nhà máy nhiệt điện, hóa dầu và đường ống khí đốt"
    ],
    "applications": [
      "Hơi nước quá nhiệt",
      "Dầu thô",
      "Khí đốt tự nhiên",
      "Hóa chất ăn mòn",
      "Axit & kiềm",
      "Môi chất dễ cháy nổ"
    ]
  },
  {
    "stock_status": "Chưa xác nhận tồn kho",
    "image": "",
    "mediums": [
      "Hơi nước",
      "Dầu và hydrocarbon",
      "Khí",
      "Nước",
      "Hóa chất công nghiệp"
    ],
    "brand": "Ningbo Sunwell",
    "country": "Trung Quốc (China)",
    "family": "SUNWELL SW600 Series",
    "flange_standards": [
      "ASME B16.20",
      "EN 1514-2",
      "DIN 2690",
      "JIS B2404",
      "HG/T 20610",
      "BS 3381",
      "TEMA",
      "Kích thước phi tiêu chuẩn"
    ],
    "pressure_classes": [
      "Class 150",
      "Class 300",
      "Class 400",
      "Class 600",
      "Class 900",
      "Class 1500",
      "Class 2500",
      "PN 10",
      "PN 16",
      "PN 25",
      "PN 40",
      "PN 64",
      "PN 100",
      "PN 160",
      "PN 250",
      "JIS 10K",
      "JIS 16K",
      "JIS 20K",
      "JIS 30K",
      "JIS 40K",
      "JIS 63K"
    ],
    "winding_materials": [
      "SS304",
      "SS304L",
      "SS316",
      "SS316L",
      "SS321",
      "Monel 400",
      "Inconel 600/625",
      "Hastelloy C276",
      "Titanium"
    ],
    "ring_materials": [
      "Thép carbon",
      "SS304",
      "SS316L"
    ],
    "size_range": "DN 10–DN 3000 mm (NPS 1/2–80 in); nhận gia công vách ngăn TEMA theo bản vẽ",
    "pressure_max_bar": 200,
    "thickness_mm": [
      "3,2 mm",
      "4,5 mm",
      "6,4 mm",
      "7,2 mm"
    ],
    "spec_modes": [
      "Có tiêu chuẩn",
      "Phi tiêu chuẩn"
    ],
    "source_ids": [
      "kiduco-swg",
      "sunwel-sw600-catalog"
    ],
    "id": "sunwel-sw600-he",
    "name": "Ningbo Sunwell SW600-HE (Heat Exchanger Gasket)",
    "style": "SW600-HE — Gioăng xoắn có vách ngăn dòng hàn liền cho bồn trao đổi nhiệt",
    "construction_types": [
      "Theo thiết kế đặc biệt",
      "Vòng trong + vòng ngoài (IR/OR)"
    ],
    "filler_materials": [
      "Flexible Graphite",
      "PTFE"
    ],
    "temp_min_c": -200,
    "temp_max_c": 650,
    "standards": [
      "TEMA",
      "ASME B16.20",
      "ISO 9001"
    ],
    "features": [
      "Gia công các vách ngăn đơn/kép/đa khoang hàn kín chính xác theo bản vẽ TEMA",
      "Ngăn chặn trộn lẫn môi chất giữa các ngăn trao đổi nhiệt",
      "Độ đàn hồi cao bù đắp hiện tượng co giãn nhiệt trong vận hành"
    ],
    "applications": [
      "Dung môi truyền nhiệt",
      "Nước giải nhiệt",
      "Hơi ngưng tụ",
      "Khí hóa dầu"
    ]
  }
];

const officialImages = {
 'klinger-maxiflex-crir':'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAYEBQUFBAYFBQUHBgYHCQ8KCQgICRMNDgsPFhMXFxYTFRUYGyMeGBohGhUVHikfISQlJygnGB0rLismLiMmJyb/2wBDAQYHBwkICRIKChImGRUZJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJib/wAARCAFAAeADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD6pooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKDRQaAEooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAClpKWgAooooAKKKKACg0UGgBKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKY0sSjLSoo92AoAfRWLf+K/Denk/bNatIcdd0grkdY+M3gnTnKJePe472y7gazlUhHdmcqtOHxNI9Ipa8J1P9oTTlU/2Zo8sp7eedv8q9H+GHiyfxl4cXV7izS0ZmK+WjFh39aiFenOXLF3ZnDE0qkuSLuzr6KKK3OgKKKKACg0UGgBKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiio5riCAZmnjiH+24H86AJKK5nWfHfhPRlLX2tW67f7jbv5VwGu/Hzw9aMY9MsLi/PaQEKv61lOtTh8TMJ4ilT+KSPZaK+Y9U+PviObcun6fa26HozglhXJ6p8VfHGoAqdalt1PUQ8Vyyx1JbanHLM6EdtT68vNT06yjaS7voIVXrukArmdR+JvgiwBE2v27OP4EySa+Oby/vb2Zp7u7mmkY5ZncnNVjyeefrXNLMX9mJxzzZ/ZifUOp/HvwtalktbO7u2/hZQAtcjqn7QepMpXTdGgQno0rHIrwyiueWNrPrY5ZZjXls7Hcav8VPHGpOxbWZLeJv+WUQAFcvea3rF5/x86ndSf9tSKz6K5pVZy3Zxzr1J/FJjnkkk/wBZI7/7zE0zA9KWiszK4V9Xfs4/8k/j/wCuh/ma+Ua+rv2cv+Sfx/8AXQ/zNd+A/jfI9PLP4/yPVKKKK94+nCiiigAoNFBoASiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiq95e2dku+7uooF9ZHC0AWKK4nXfih4L0bcJ9WSdl/ht/n5/CvNPEH7QXzNFoekZHaeZv/ZawniKUN2c1TFUafxSPoGqGpaxpWmKW1DULe2wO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vBniix+y/adKdRGTkod38qxJLS/iiuEa0uIm83GWjIr60qC4tba4UrPBHKPRlzQB498IIILhtSinnKbCrYVsHIFejx2FxK5NtJthHRpuS1aNpo+lWcrTWthBDI/LMi4Jq/QBgy2F7EuQq3B/2OKrfvUUefA8T/3cZrp6KAOX02Vvtt0YonkZwuFxitqOxMnzXbb++wdKugAHIABPU0tO7AAAAABgDtRRRSAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKWkpaACiiigAooooAKDRQaAEooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACilooAKSiigAoopaAEooooAKKKWgBKKWkoAKKKWgBKKWkoAKKWkoAKKKKACiiigAooooAKKWigBKKKKACiiigApaSloAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAP/2Q==',
 'klinger-maxiflex-cr':'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAYEBQUFBAYFBQUHBgYHCQ8KCQgICRMNDgsPFhMXFxYTFRUYGyMeGBohGhUVHikfISQlJygnGB0rLismLiMmJyb/2wBDAQYHBwkICRIKChImGRUZJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJib/wAARCAFAAeADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD6pooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACijNGaACijNGaACijNGaACijNGaACijNGaACijNGaACijNGaACijNGaACijNGaACijNGaACijNGaACiijNABRRmjNABRRmjNABRRmjNABRRmjNABRRmigAoozRQAUUUZoAKKM0ZoAKKKM0AFFFFABRRRmgAooozQAUUZozQAUUZozQAUUZooAKKKKACiiigAoNFFACUUuKMUAJRS4oxQAlFLijFACUUuKMUAJRS4oxQAlFLijFACUUuKMUAJRS4oxQAlFLiigBKKWkoAKKKKACiiigAooooAKKKKACiiigAooooAKKWkoAKKKKACiiigAooooAKKKKACiiigAoopaACkoooAKKKKACiiigApaShWVvusDjrg0ALRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFJQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUyeaGBN88qRL6uwAoAfRWU3iLQFYq2t2CsOoNwn+NZWv/EDwlodqbi71m3cD+GBxIx/AVDnFbsh1ILVs6qivEv8AhoLRd90P7HuNsf8AqTvH73/CuE8S/HLxRqUrJpaRabanouNz/nXPLGUYq97nJPH0IK97n1RWHr3izw9oNuZ9T1W3hUdQHDN+Q5r5KvviV40vNNisJNbnSOMk74zh2z2J71ydxPNcymW4meaQ9WdsmuWeYxXwo46maxS9yJ9Z6z8aPBNjZCe1vWv5GGVhiUgn86831X9oLWJJ1OlaTBDDnlZ/mJH4V4hxmiuSeOqy20OCpmVee2h6P4g+MnjTVWYQ3i6dGegthg4+te3/ALP95d3/AIIW6vbh7id5DukkOSeTXyTX1b+ziVPgBACCRIcj05NbYOrOdb3mdGArVKtf33fQ9Vooor2j6EKKKKAA0lKaSgAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiigkAZJAHvQAUVi6r4q8OaTkajrNpbkdmkGa4DxF8cvCunCSPT1m1C4H3dq4Q/jWcqsIfEzKdanT+KVj1mkdlRSzkKo5JJ6V8s678dvFl8CunQwaYPVRvP61wWreL/ABLq0hkvdZumJ6hJCo/IVxTx9NfDqefUzSjH4Vc+vPEHj3wpoVs817q8DFP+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/r1JLJNP/r3+XtGvCgU1FVF2qMD+dLW9u4hR0wBxRQKGKqMswApiCkd1QZY49Pen28FxdcoBDGf+Wkn+Fadjpasd6JvIP+tk6A+wqZTSGZiQXMybkAhjPSSTv7YrSsdLTaGWIzv/AM9Jein6VrG3todr3Lh2HI3dM+wpVnuLgf6PH5cZ6SP1/KsJVGx2GC1ggTfdyB8/wnhc+wp4uZHG20gJXpubjH4U9LOPcJJSZXH97oD7CrNZjKiWjMd91MZGPVRwv5VZjjSJdsaBV9BTqKACiiigAooooAKKKKACiiigAooooAKWkpaACiiigAooooAKMUUUAGKMUUUAGKMUUUAGKMUUUAGKMUUUAGKMUUUAGKMUUUAGKMUUUAGKMUUUAGKMUUUAIyhhtYBgexFUbnRdIugRcaZaSg/34VP9Kv0UmriaT3OK1X4YeC9T3efo6IT3iOzH5Vb8M+AvDXh22MFjYK2c/PL85H0z0rqqKhU4J3S1M1RpqXNyq55jd/CiKW8nmh1swxSuWERtd232zvH8qi/4VIcf8jDz6/Y+3/fdep0Voanln/CpOCB4gwO3+h9P/H6D8JBn/kP8Y6fZO/r9+vU6KAPLB8JMD/kYOe5+x9f/AB+j/hUn/Uwf+Sf/ANnXqdFAHln/AAqXO7PiDr/059P/AB+uo0XwncafZi1uNX+1hPusbfaQPT7xrq6Kak1sBh/2B/09/wDkP/69H9gf9Pf/AJD/APr1uUVXtJdxWMI6AcfLeAH3iz/WpLXQYofmebzpf7zpx+Wa2aKOeQWKlvYxRfM5Mr9yw4/Kp5UkZCsUgi4wDtzj9akoqBlaGzijGWzK56s/PNWcUUUAGKMUUUAGKMUUUAGKMUUUAGKMUUUAGKMUUUAGKMUUUAGKMUUUAGKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigD//Z',
 'klinger-maxiflex-rir':'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAYEBQUFBAYFBQUHBgYHCQ8KCQgICRMNDgsPFhMXFxYTFRUYGyMeGBohGhUVHikfISQlJygnGB0rLismLiMmJyb/2wBDAQYHBwkICRIKChImGRUZJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJib/wAARCAFAAeADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD6pooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKM0UGgAzRmkooAXNGaSigBc0ZpKKAFzRmkooAXNGaSigBc0ZpKKAFzRmkooAXNGaSigBc0ZpKKAFzRmkooAXNGaSigBc0ZpKKAFzRmkooAXNGaSigBc0ZpKKAFzRmkooAXNGaSigBc0ZpKKAFzRmkooAXNGaSkd1Tl3VfqcUAOzRmub17xv4U0AH+1dctYGH8O/JJ/CuB1z4/+ENP3raw3V42PldF+Q/jQB7FmjNfMOtftF6xOrR6RokEaMP8AXMxLL+FcBrnxa8d6wGiOtlITwYol2/rQB9n32r6XYAm81C3gA675AK5bVfin4G05Cza7b3DDqkDbzXxJcX18zNLPqV0Wf7ySyFhVZoVbExix6SJQB9X6x+0T4UtVI02wu9Ql/usfKH54Nc9/w02oJDeB5F9CdSGD/wCQq+c0k8wiNJBN2K4waHIgOfMaDthhkUAfRv8Aw0w+N3/CEAr/ALOq5P5eTSH9poHiPwSSe+7U9v8A7Rr50Rd67njJBOfMU012Zj5QkEv+wRg0AfRx/aY2f6zwSw911PI/9FUiftMO2SPBAKj01bn8vJr51X90hPzQezciowhc+Y0Zkx/GhxigD6QP7TKcAeDDu9DqeP8A2jXrvwx8ZN448NrrTaYNOLMV8kXHnf8Aj21f5V8LO5ZdiSAr/dI5r66/ZiQJ8OIgIzH+8PBOe5oA9dooooAKKKKACkNLQaAEooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAoooPAJOAB3NABRWHrfizw7ols1xqOrW0aL1CyBm/IV5nrn7QfhS0Df2Va3GpkcZU7MfgaAPaKjnuLeAZnnjiHq7hf518p69+0B4q1FZIdKtoLGJv4yP3ij615nq/ijX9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',
 'klinger-maxiflex-r':'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAYEBQUFBAYFBQUHBgYHCQ8KCQgICRMNDgsPFhMXFxYTFRUYGyMeGBohGhUVHikfISQlJygnGB0rLismLiMmJyb/2wBDAQYHBwkICRIKChImGRUZJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJib/wAARCAFAAeADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD6pooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAoopHdEBLsqgdycUALRWNeeKvDFk+y88R6VbN/dmvY0P6tVU+OvBAOD4y0EH/sJQ/wDxVAHR0Vzp8deCR18Y6D/4Mof/AIqj/hOfBOM/8JjoOPX+0of/AIqgDoqK5weOvBB6eMdBP01KH/4ql/4TrwRnH/CY6Dx/1Eof/iqAOiornD468EDr4y0EfXUof/iqX/hOvBOM/wDCY6Dj/sJQ/wDxVAHRUVzo8deCCcDxjoJP/YSh/wDiqQ+OvBA6+MdBH11KH/4qgDo6K50+OvBA6+MdBH/cSh/+KpB468EEZHjHQSPbUof/AIqgDo6K5z/hOvBGcf8ACY6Dn0/tKH/4qlPjrwQOvjHQR/3Eof8A4qgDoqK5w+OvBAGT4x0HHr/aUP8A8VQvjvwO3C+MtAb6anCf/ZqAOjorBh8ZeEJn2Q+KtFkb+6moRE/o1atvf2Fyu62vbedfWOVWH6GgCzRTfMTrvX86cCCMg5FABRRRQAUUUUAFBooNACUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFI7KilnYKo6ljgVzuveN/Cugx79T1q2iHor7j+lAHR0e54rwLxR+0PYwu0Ph3TWuMdLiY/I34DmvLvEnxi8c65uj+3/2dCw5Fr90j09aAPrXWPFPh3RlJ1PWLW2wMkM+T+lee658efBmnEi1FzqJzgGBeDXydcTXNwWlkuJJZJDlmLk5/A1XxtOIxgj+JOKAPcvEf7Q+u3KtDo2lxWyNwJiSXH4GvMdb8b+LdcDDUtbuLhWOdqsUIH4VzhyGBIDsBgY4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',
 'klinger-maxiflex-r-graflex':'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAYEBQUFBAYFBQUHBgYHCQ8KCQgICRMNDgsPFhMXFxYTFRUYGyMeGBohGhUVHikfISQlJygnGB0rLismLiMmJyb/2wBDAQYHBwkICRIKChImGRUZJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJib/wAARCAFAAeADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD6pooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACimyyxxIXlkWNR1ZjgCs1vEfh5SQ2u6apHUG7jH9aANSisn/hJPDv/Qf0z/wLj/xpf+Ek8O/9B/TP/AuP/GgDVorK/wCEk8O/9B/TP/AuP/Gj/hJPDv8A0H9M/wDAuP8AxoA1aKyv+Ek8O/8AQf0z/wAC4/8AGj/hJPDv/Qf0z/wLj/xoA1aKyv8AhJPDv/Qf0z/wLj/xo/4STw7/ANB/TP8AwLj/AMaANWisr/hJPDv/AEH9M/8AAuP/ABo/4STw7/0H9M/8C4/8aANWisr/AISTw7/0H9M/8C4/8aP+Ek8O/wDQf0z/AMC4/wDGgDVorK/4STw7/wBB/TP/AALj/wAaP+Ek8O/9B/TP/AuP/GgDVorK/wCEk8O/9B/TP/AuP/GoZPF3hSM4k8T6Qh/2r6If+zUAbdFYP/CZeEP+hq0X/wAGEX/xVOXxh4Sb7vinRm+l/F/8VQBuUVjjxT4YPTxHpR/7fY//AIqnDxL4cPTxBpn/AIGR/wCNAGtRWT/wkvhz/oP6Z/4GR/41fs7yzvovOsrqG6i/vwyB1/MUAT0UUUAFFFFABQaKQ0AFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFBIUFmIAHUmgAormNc8ceHtILxyXizzr/yyi5J/HpXmniH4l6zqDPHpv+gW5+6y/wCs/GgD2TU9X03S4TLfXsUCj+83Neca98VkG6HRbMsw482bgfUV5Zc3FxdStNczyTSN1LMTmoqANXWvEOsazJvv76RwPuop2gflWTgDnAzS0UAFFFFABRRRQAUUUUAFFFFABRTJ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SgqxMRG1f4UB5b60AQiFgNQlXDrMcoR3+lXfDnhqa6Md1qC7IRysf96tvRtMyqyzoEVfuIBXQLgAADAHb0oAIkSKMRxqFVRgAVIKaKZNPHBGZJGAAoAlZ1RdzHAFczrviaKANBbfPL04rL8Q+IpJ3NvZvgDq3pXG39/FagqCZbhzwg5LGgC5qN9ybm+myewJ4FP8OeF/EnjaUHT4/sumbsNdScD8B3rpPAHwvvtfkXVPFiPb2fDRWwOGf6+le86fZWun2cdnZQrDBEMKijAFAHM+B/AWieE7Zfs0InvSPnuZBlie+PQV11FFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFLQAlFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFLSUtABRRRQAUUUUAFFFFABRRRQAUUUUAIyq6lWUMp4IIyDWedC0MksdGsCT1Jtk5/StGigDM/sDQf+gJp/wD4Cp/hSnQNCPXRdP6Y/wCPVP8ACtKigDN/sDQv+gLp/TH/AB6p/hSf2BoPP/Ek0/kY/wCPVOnp0rTooAzB4f0EFCNE07Kfd/0VPl+nHFKug6GsnmLounq/94WyZ/PFaVFAFX+ztP8A+fG2/wC/S/4Uv9n2H/Pjb/8Afpf8Ks0UAVv7PsP+fK3/AO/S/wCFRy6RpMwxNplnIPR4FP8ASrtFAGV/wjfh3p/YOm/+Akf+FNh8MeGobgXMPh7S4p16SpZxhh+IGa16KACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigD/9k=',
 'klinger-maxiflex-htx':'data:image/jpeg;base64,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PNAHwK0ctvo1zDcRPDKLsZR1II4qbVQo0SycDD8jcOtfbWteFfD2tQmHUdKtplJycIFJ/EVw3iP4I+EtVs1t7PztM2Z2mI7sH8aAPmjxI72/9k3cLFZxZo2/uT70lxeGx1RJGP7i7hVrlB0bPU49a9c8a/AzXpba3/sa+guRawCILLwz4rzHxr4T8S6ZOi3mjXKLHbqhcJkEjrigDa+H/iI+GNdfSbiQ/wBn3JDRfN/q8/d+lfQfhvWrfV4HWOQNPCcOM9fcV8j+KCVvBkMhEEY5BGDgV7T4Q0zVNS1K0h0ppIiY08yZeijHU0Aez0Vdj0OSO1ji+3yNIi4LlR8xqC4sb+FS4iWVR2T7xoAhopnmBVzKjQn+645FPBBGQRg0AKOorxrxx/yNmof7w/lXso6ivGvHGT4tvwASS4AA78UAYZr0XwD4Clv2i1TV0MdqDuSE9X+vtWh8PfAW3ytX1qMEkbobc9vc16mAFACgADgAUANijjhjWKJAiKMBVGAKdRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFLSUtABRRRQAUUUUABpKU0lABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABTZI45BiSNXHowzTqKAOa13wL4S13J1TQ7acn+Lbg/pWrouj6fotmtpp8CxRqMcdSK0KKACiiigBrIjfeRW+oqpLpdk4P7rax6MD0q7RQBizaPOmGtrne2eRL0/SsjR/BkCa/d63qqxz3EjgwoPuoPX612NFAB9KKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKWkpaACiiigAooooADSUtGKAEopcUYoASilxRigBKKXFGKAEopcUYoASilxRigBKKXFGKAEopcUYoASilxRigBKKXFGKAEopcUYoASilxRigBKKXFGKAEopcUYoASilxRigBKKXFGKAEopcUYoASilxRigBKKXFGKAEopcUYoASilxRigBKKXFGKAEopcUYoASilxRigBKKXFGKAEopcUYoASilxRigBKWjFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQB//Z',
 'garlock-flexseal-rw':'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAYEBQUFBAYFBQUHBgYHCQ8KCQgICRMNDgsPFhMXFxYTFRUYGyMeGBohGhUVHikfISQlJygnGB0rLismLiMmJyb/2wBDAQYHBwkICRIKChImGRUZJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJib/wAARCAFAAeADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD6pooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooqPzAT1oAkyKTcPWmFk/vDNLhP7woAduFGRTcJ/eH50YT+8PzoAeCD0qOeeKBN8rbRSgKOQ1VdRtVvYBGX6HNAFyN1kQOpyp6GlqG2RYYEi3A7Ripdy/3h+dAC0Um5f7w/Ojcv94fnQAtIWA70mV/vCkOw/wAQ/OgB4INGaZ8g/iH50fKf4xQA+jIpvy/3v1prMh43igB4IPQ0tcR8TPE//CJaWl/1BOKw0+IySeBpfEKjiMZNAHqdFeb+EvHg1zwXca8owIlJ/Ksrwd8Uotc0u/u9v/HqSPyoA9dorxzwf8Votdu76FR/x7Zz+FJ4R+Kia/4puNHQY8rP6UAeyUV4dYfGCObx/L4ZYZKPtBrR1n4nrZ+NovD2Ml8UAewZFFeReOPiYnh3XNPsGGftOKz/ABh8Wk0O9sowOLkgfnQB7bRXlPxA+JKeFtBstTkUkXCgj8ay/F/xVGk+AbTxIgP+k4AH1oA9qorwzQfi0178PZvEjA/u2216n4C1r/hIfC9nq3/Pdc0AdBRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRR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QAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAf/9k=',
 'garlock-flexseal-rwi':'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAYEBQUFBAYFBQUHBgYHCQ8KCQgICRMNDgsPFhMXFxYTFRUYGyMeGBohGhUVHikfISQlJygnGB0rLismLiMmJyb/2wBDAQYHBwkICRIKChImGRUZJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJib/wAARCAFAAeADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD6pooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiuH+Lfi6bwd4cbU4Y/MYZ4oA7iivjr/AIae1jcf+JfxnjkUv/DTurHrYUAfYmR61W1CeSC2aSJdzDtXyGf2nNW7af8ArSN+05qxGDp/H4UAfX1hNJNbrJKoVj2qxketfHH/AA05rA4Gn8fUUo/ae1gc/wBm/qKAPsaivjwftRaz/wBAwfmKX/hqLWMf8gwfmKAPsKjnNfHh/ai1n/oGD8xR/wANRaznP9mD8xQB9hk4rnfF3iqw8M2gnvXC5OBmvmOz/ab1i5vYIm04BXkCnp3Ndn+0TfNqfgHT9S+40+1j7UAenXfxG0yGG1lDKVuMY5rb1Lxdo+laXDf6hcCKOUZX3r5Q8UzSQ+FdCKuQxC85ruvjJG5+EujzFiWKrls0Aez6h8QvD2n2ltd3dyI4bo/u2z1q3qfjXQdNsre9uroLBcY2N618ufFNM/DDwocncSvzZra+JYMPw28NlyX5XnNAH0Rf+NtCsLKG9uLkLBNjY3rTdT8c+HtOsYL25uwsM5AQ+teEfEAwt8OdIduPu45rC+Iuf+EC0NmJK+anegD6c1bxbo2laVDqd3cBLebGxvXNZ2rfEPw9pltBd3NyFgmxtbPrXkvxhGfhfoRH3MJXnHxgyfCmibWITamRmgD6rufG2hW+mRalJcgW8gyrZqpq3xC0HT7WC5e4Bjn+6c186+PXkX4UaW0TlcBe9Z3xOcr4B8NsjFXZVyc9aAPqXUPG2jWGn217cTBY7jGznrU154w0aysoLu5n2Rz/AHD6184fFKR0+Hnhg7iCQvOa6fxZsl+Heh7hlvl+agD2DW/Hfh7RrSC6vrsRxT/cPrTrvxxoVpYQX89wFt7ggRtnrmvmn44Y/wCEN0RSSfnXnNani6Hb8OvDm5iyiRO9AHv+u+Pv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Kd5EOwJ5a7R0GKAPmD40eEdd1TSdJjsbYu0QXcAOle2/CWxudO8IWtvdpslVACK7F7eBwA8SsB6inqiIMKoA9BQBka/oWma1ZtBe2qS7h1YV5xN8CvDM8zStGqhjnAFewYHpRQB4+PgP4XU8KPyp3/CivDH90flXr1FAHkH/AAorwx/dX8qP+FE+Gf7q/lXr9FAHj/8Awonwz/dX8qgHwX8IC5+yHb53pivZ6h+zQef5/lL5v97vQB5hp3wV8OWN2lzGo3ocjivULSBba2jgT7sa7RUtFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAf/Z',
 'garlock-flexseal-sw':'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAYEBQUFBAYFBQUHBgYHCQ8KCQgICRMNDgsPFhMXFxYTFRUYGyMeGBohGhUVHikfISQlJygnGB0rLismLiMmJyb/2wBDAQYHBwkICRIKChImGRUZJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJib/wAARCAFAAeADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD6pooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiijNABRSZ5pQcmgAoo5z0ooAKKKQkjoKAFoo7UAn0oAKKDRQAUVkeLNZGgaFc6o0XmiAZ2+tUPAHihfFmi/2mtuYBu27TQB01FBoFABRQM56UUAFFHNHNABRRmjPrxQAUUA5ooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAoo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UqoGaYmm2CS+clnCsn94IM1booAgNnaGTzTbxl/720Zpkun2MrBpLSF2HcoDVqigCA2doQAbePA7bRTmt4Hj8toUZP7pHFS0UAQJZ2iRmNbaNUPVQowaSGytIQRDbRRg9dqgVYooArxWVpE5eO2jRj1KqATS/ZLXzfN+zx+Z/e281PRQBWksLKSTzJLWJ3H8RQE06SztJCC9vGxXplRxU9FAFeWytJVCyW0bqOxUGhbK0Vdi20YX0CirFFAEawQohRYlCnsBxTYrW2hYtFBGjHuq4qaigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAP//Z',
 'garlock-flexseal-swi':'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAYEBQUFBAYFBQUHBgYHCQ8KCQgICRMNDgsPFhMXFxYTFRUYGyMeGBohGhUVHikfISQlJygnGB0rLismLiMmJyb/2wBDAQYHBwkICRIKChImGRUZJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJib/wAARCAFAAeADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD6pooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAorE8X60dB0aXUAu7ywTivEvCf7QEmueJG0k2QUBsZ20AfRFFeK33xle28c23hv7KCJiPmxVv4tfFp/Ay25FuJfNx1GetAHr9FeNt8X3Hg/+3vswzs3bcVV+GfxnfxhHcs1qI/JBPSgD26ivIPh78Wn8VeMrrw+bYIIGK7sUfEn4tP4R8UQaMLcSeYQM4oA9forxTxz8ZH8N6bZ3gtg/2gjjHTNddN46ZPh2fFflDIj37MUAd7RXl3wh+JjeO7G7uWgEX2cHgD0rB0b40vqHjyfwz9lAETld2PegD2+ivCfiX8b5PCHiS20lbQSCUjJx0ya3vH3xTbwx4NsfEAtw5uQDtx0zQB6xRXlGn/FJrrwK/iT7OAVTdtxWB8LvjfJ4yv7q1e0EXkgkHHWgD3aivG/BnxefxB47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O+LptfScM0rbttX/ABv8NYfE3iGHVnlCtEc4oA+dfj2caBa/QV2PwkIPwY1Dnjyj/KvQ/HXwdtvE+nxWjzhPLHWtPwv8ModD8HXHh5Jgyyrt3UAecfsxEedc4P8Ay1P86+kXVXUowBUjBBrzr4Z/DiLwY0jJMH3tur0agDw34y/Bi18URtd6XEI7o88DvXhD/s8+L1YjA/75r7pooA+FP+Ge/F/oP++aP+Ge/F/oP++a+66KAPhT/hnvxf6D/vmj/hnvxf6D/vmvuuigD4U/4Z78X+g/75o/4Z78X+g/75r7rooA+FP+Ge/F/oP++aP+Ge/F/oP++a+66KAPhT/hnvxf6D/vmj/hnvxf6D/vmvuuigD4U/4Z78X+g/75pV/Z78X7hkcZ9K+6qKAOS+F2i3GgeErTTbr/AFsagHNdbRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFAH/9k=',
 'garlock-edge':'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAYEBQUFBAYFBQUHBgYHCQ8KCQgICRMNDgsPFhMXFxYTFRUYGyMeGBohGhUVHikfISQlJygnGB0rLismLiMmJyb/2wBDAQYHBwkICRIKChImGRUZJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJib/wAARCAFAAeADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD6pooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiuH+Lfi6bwd4cbU4Y/MYZ4oA7iivjr/AIae1jcf+JfxnjkUv/DTurHrYUAfYmR61W1CeSC2aSJdzDtXyGf2nNW7af8ArSN+05qxGDp/H4UAfX1hNJNbrJKoVj2qxketfHH/AA05rA4Gn8fUUo/ae1gc/wBm/qKAPsaivjwftRaz/wBAwfmKX/hqLWMf8gwfmKAPsKjnNfHh/ai1n/oGD8xR/wANRaznP9mD8xQB9hk4rnfF3iqw8M2gnvXC5OBmvmOz/ab1i5vYIm04BXkCnp3Ndn+0TfNqfgHT9S+40+1j7UAenXfxG0yGG1lDKVuMY5rb1Lxdo+laXDf6hcCKOUZX3r5Q8UzSQ+FdCKuQxC85ruvjJG5+EujzFiWKrls0Aez6h8QvD2n2ltd3dyI4bo/u2z1q3qfjXQdNsre9uroLBcY2N618ufFNM/DDwocncSvzZra+JYMPw28NlyX5XnNAH0Rf+NtCsLKG9uLkLBNjY3rTdT8c+HtOsYL25uwsM5AQ+teEfEAwt8OdIduPu45rC+Iuf+EC0NmJK+anegD6c1bxbo2laVDqd3cBLebGxvXNZ2rfEPw9pltBd3NyFgmxtbPrXkvxhGfhfoRH3MJXnHxgyfCmibWITamRmgD6rufG2hW+mRalJcgW8gyrZqpq3xC0HT7WC5e4Bjn+6c186+PXkX4UaW0TlcBe9Z3xOcr4B8NsjFXZVyc9aAPqXUPG2jWGn217cTBY7jGznrU154w0aysoLu5n2Rz/AHD6184fFKR0+Hnhg7iCQvOa6fxZsl+Heh7hlvl+agD2DW/Hfh7RrSC6vrsRxT/cPrTrvxxoVpYQX89wFt7ggRtnrmvmn44Y/wCEN0RSSfnXnNani6Hb8OvDm5iyiRO9AHv+u+Pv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Kd5EOwJ5a7R0GKAPmD40eEdd1TSdJjsbYu0QXcAOle2/CWxudO8IWtvdpslVACK7F7eBwA8SsB6inqiIMKoA9BQBka/oWma1ZtBe2qS7h1YV5xN8CvDM8zStGqhjnAFewYHpRQB4+PgP4XU8KPyp3/CivDH90flXr1FAHkH/AAorwx/dX8qP+FE+Gf7q/lXr9FAHj/8Awonwz/dX8qgHwX8IC5+yHb53pivZ6h+zQef5/lL5v97vQB5hp3wV8OWN2lzGo3ocjivULSBba2jgT7sa7RUtFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAf/Z',
 'garlock-ule':'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAYEBQUFBAYFBQUHBgYHCQ8KCQgICRMNDgsPFhMXFxYTFRUYGyMeGBohGhUVHikfISQlJygnGB0rLismLiMmJyb/2wBDAQYHBwkICRIKChImGRUZJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJib/wAARCAFAAeADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD6pooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiuH+Lfi6bwd4cbU4Y/MYZ4oA7iivjr/AIae1jcf+JfxnjkUv/DTurHrYUAfYmR61W1CeSC2aSJdzDtXyGf2nNW7af8ArSN+05qxGDp/H4UAfX1hNJNbrJKoVj2qxketfHH/AA05rA4Gn8fUUo/ae1gc/wBm/qKAPsaivjwftRaz/wBAwfmKX/hqLWMf8gwfmKAPsKjnNfHh/ai1n/oGD8xR/wANRaznP9mD8xQB9hk4rnfF3iqw8M2gnvXC5OBmvmOz/ab1i5vYIm04BXkCnp3Ndn+0TfNqfgHT9S+40+1j7UAenXfxG0yGG1lDKVuMY5rb1Lxdo+laXDf6hcCKOUZX3r5Q8UzSQ+FdCKuQxC85ruvjJG5+EujzFiWKrls0Aez6h8QvD2n2ltd3dyI4bo/u2z1q3qfjXQdNsre9uroLBcY2N618ufFNM/DDwocncSvzZra+JYMPw28NlyX5XnNAH0Rf+NtCsLKG9uLkLBNjY3rTdT8c+HtOsYL25uwsM5AQ+teEfEAwt8OdIduPu45rC+Iuf+EC0NmJK+anegD6c1bxbo2laVDqd3cBLebGxvXNZ2rfEPw9pltBd3NyFgmxtbPrXkvxhGfhfoRH3MJXnHxgyfCmibWITamRmgD6rufG2hW+mRalJcgW8gyrZqpq3xC0HT7WC5e4Bjn+6c186+PXkX4UaW0TlcBe9Z3xOcr4B8NsjFXZVyc9aAPqXUPG2jWGn217cTBY7jGznrU154w0aysoLu5n2Rz/AHD6184fFKR0+Hnhg7iCQvOa6fxZsl+Heh7hlvl+agD2DW/Hfh7RrSC6vrsRxT/cPrTrvxxoVpYQX89wFt7ggRtnrmvmn44Y/wCEN0RSSfnXnNani6Hb8OvDm5iyiRO9AHv+u+Pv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Kd5EOwJ5a7R0GKAPmD40eEdd1TSdJjsbYu0QXcAOle2/CWxudO8IWtvdpslVACK7F7eBwA8SsB6inqiIMKoA9BQBka/oWma1ZtBe2qS7h1YV5xN8CvDM8zStGqhjnAFewYHpRQB4+PgP4XU8KPyp3/CivDH90flXr1FAHkH/AAorwx/dX8qP+FE+Gf7q/lXr9FAHj/8Awonwz/dX8qgHwX8IC5+yHb53pivZ6h+zQef5/lL5v97vQB5hp3wV8OWN2lzGo3ocjivULSBba2jgT7sa7RUtFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAf/Z',
 'garlock-low-load':'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAYEBQUFBAYFBQUHBgYHCQ8KCQgICRMNDgsPFhMXFxYTFRUYGyMeGBohGhUVHikfISQlJygnGB0rLismLiMmJyb/2wBDAQYHBwkICRIKChImGRUZJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJiYmJib/wAARCAFAAeADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD6pooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiuH+Lfi6bwd4cbU4Y/MYZ4oA7iivjr/AIae1jcf+JfxnjkUv/DTurHrYUAfYmR61W1CeSC2aSJdzDtXyGf2nNW7af8ArSN+05qxGDp/H4UAfX1hNJNbrJKoVj2qxketfHH/AA05rA4Gn8fUUo/ae1gc/wBm/qKAPsaivjwftRaz/wBAwfmKX/hqLWMf8gwfmKAPsKjnNfHh/ai1n/oGD8xR/wANRaznP9mD8xQB9hk4rnfF3iqw8M2gnvXC5OBmvmOz/ab1i5vYIm04BXkCnp3Ndn+0TfNqfgHT9S+40+1j7UAenXfxG0yGG1lDKVuMY5rb1Lxdo+laXDf6hcCKOUZX3r5Q8UzSQ+FdCKuQxC85ruvjJG5+EujzFiWKrls0Aez6h8QvD2n2ltd3dyI4bo/u2z1q3qfjXQdNsre9uroLBcY2N618ufFNM/DDwocncSvzZra+JYMPw28NlyX5XnNAH0Rf+NtCsLKG9uLkLBNjY3rTdT8c+HtOsYL25uwsM5AQ+teEfEAwt8OdIduPu45rC+Iuf+EC0NmJK+anegD6c1bxbo2laVDqd3cBLebGxvXNZ2rfEPw9pltBd3NyFgmxtbPrXkvxhGfhfoRH3MJXnHxgyfCmibWITamRmgD6rufG2hW+mRalJcgW8gyrZqpq3xC0HT7WC5e4Bjn+6c186+PXkX4UaW0TlcBe9Z3xOcr4B8NsjFXZVyc9aAPqXUPG2jWGn217cTBY7jGznrU154w0aysoLu5n2Rz/AHD6184fFKR0+Hnhg7iCQvOa6fxZsl+Heh7hlvl+agD2DW/Hfh7RrSC6vrsRxT/cPrTrvxxoVpYQX89wFt7ggRtnrmvmn44Y/wCEN0RSSfnXnNani6Hb8OvDm5iyiRO9AHv+u+Pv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Kd5EOwJ5a7R0GKAPmD40eEdd1TSdJjsbYu0QXcAOle2/CWxudO8IWtvdpslVACK7F7eBwA8SsB6inqiIMKoA9BQBka/oWma1ZtBe2qS7h1YV5xN8CvDM8zStGqhjnAFewYHpRQB4+PgP4XU8KPyp3/CivDH90flXr1FAHkH/AAorwx/dX8qP+FE+Gf7q/lXr9FAHj/8Awonwz/dX8qgHwX8IC5+yHb53pivZ6h+zQef5/lL5v97vQB5hp3wV8OWN2lzGo3ocjivULSBba2jgT7sa7RUtFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAf/Z',
 'valqua-6590':'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/4QBaRXhpZgAATU0AKgAAAAgABQMBAAUAAAABAAAASgMDAAEAAAABAAAAAFEQAAEAAAABAQAAAFERAAQAAAABAAAOw1ESAAQAAAABAAAOwwAAAAAAAYagAACxj//bAEMABwUGBgYFBwYGBggIBwkLEgwLCgoLFxARDRIbFxwcGhcaGR0hKiQdHyggGRolMiUoLC0vMC8dIzQ4NC43Ki4vLv/bAEMBCAgICwoLFgwMFi4eGh4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLv/AABEIAUAB4AMBIgACEQEDEQH/xAAfAAABBQEBAQEBAQAAAAAAAAAAAQIDBAUGBwgJCgv/xAC1EAACAQMDAgQDBQUEBAAAAX0BAgMABBEFEiExQQYTUWEHInEUMoGRoQgjQrHBFVLR8CQzYnKCCQoWFxgZGiUmJygpKjQ1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4eLj5OXm5+jp6vHy8/T19vf4+fr/xAAfAQADAQEBAQEBAQEBAAAAAAAAAQIDBAUGBwgJCgv/xAC1EQACAQIEBAMEBwUEBAABAncAAQIDEQQFITEGEkFRB2FxEyIygQgUQpGhscEJIzNS8BVictEKFiQ04SXxFxgZGiYnKCkqNTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqCg4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2dri4+Tl5ufo6ery8/T19vf4+fr/2gAMAwEAAhEDEQA/APpGiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiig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',
 'valqua-7590':'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/4QBaRXhpZgAATU0AKgAAAAgABQMBAAUAAAABAAAASgMDAAEAAAABAAAAAFEQAAEAAAABAQAAAFERAAQAAAABAAAOw1ESAAQAAAABAAAOwwAAAAAAAYagAACxj//bAEMABwUGBgYFBwYGBggIBwkLEgwLCgoLFxARDRIbFxwcGhcaGR0hKiQdHyggGRolMiUoLC0vMC8dIzQ4NC43Ki4vLv/bAEMBCAgICwoLFgwMFi4eGh4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLv/AABEIAUAB4AMBIgACEQEDEQH/xAAfAAABBQEBAQEBAQAAAAAAAAAAAQIDBAUGBwgJCgv/xAC1EAACAQMDAgQDBQUEBAAAAX0BAgMABBEFEiExQQYTUWEHInEUMoGRoQgjQrHBFVLR8CQzYnKCCQoWFxgZGiUmJygpKjQ1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4eLj5OXm5+jp6vHy8/T19vf4+fr/xAAfAQADAQEBAQEBAQEBAAAAAAAAAQIDBAUGBwgJCgv/xAC1EQACAQIEBAMEBwUEBAABAncAAQIDEQQFITEGEkFRB2FxEyIygQgUQpGhscEJIzNS8BVictEKFiQ04SXxFxgZGiYnKCkqNTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqCg4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2dri4+Tl5ufo6ery8/T19vf4+fr/2gAMAwEAAhEDEQA/APpGiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiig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ZRcCDbSbasbKNlFwsV9tdf4TGNOf/roa5fbXVeFxiwf/AK6GsMS/cNqC982qKKK887QooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAQ9DXn9wv+kS/7xr0E9DXCXC/6RJ/vGurDPVmFfoVdtOCVKFpdtdXMc1iHZSheelSheaXbRcLEW0elLt9qk2inBeKVx2ItvtRt9qm20YouFiHb7UoWpcUYpXCxFspdlShaXbRcLEO2jbU22jbRcLEBWl21Nto20XCxDtpQtS7aNtFx2I9tG2pCtKAKLisRbaQrU2BQQKLhYg20bam20baLhYh20bam20baLhYh20bam20baLhYiC0bamAGKMCi4WINtG2pttG2i4WIdtG2pttJtouFiErXTeGhixf/roa58rXReHRiyf/AHzWNd+4a0V7xrUUUVxnUFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABWe2kWLMWMRyTk/Ma0KKak1sJpPczv7HsP+eR/76NH9j2H/PI/99GtGiq9pLuLkj2M7+x7D/nkf++jS/2PY/8APM/99GtCij2ku4ckexn/ANj2P/PI/wDfRo/six/55n/vo1oUUe0l3Dkj2M/+yLH/AJ5n/vo0f2RY/wDPM/8AfRrQopc8u4ckexn/ANkWP/PM/wDfRo/six/55n/vo1oUUc8u4ckexn/2TY/88z/30aX+yrL/AJ5n/vo1foo55dw5Y9ih/ZVl/wA8z/30aP7Ksv8Anmf++jV+ijnl3Dlj2KH9lWX/ADzP/fRo/sqy/wCeZ/76NX6KOeXcOWPYof2VZf8APM/99Gj+ybL/AJ5n/vo1foo55dw5I9ih/ZNl/wA8z/30aP7Jsv8Anmf++jV+ijnl3Dlj2KH9k2X/ADzP/fRo/smy/wCeZ/76NX6KOeXcOWPYof2VZf8APM/99Gj+yrL/AJ5n/vo1foo55dw5Y9ih/ZVl/wA8z/30aP7Ksv8Anmf++jV+ijnl3Dlj2KH9lWX/ADzP/fRo/sqy/wCeZ/76NX6KOeXcOSPYof2VZf8APM/99Gj+yrL/AJ5n/vo1foo55dw5I9ih/ZVl/wA8z/30aP7Ksv8Anmf++jV+ijnl3Dkj2KH9lWX/ADzP/fRo/smy/wCeZ/76NX6KOeXcOWPYz/7Jsf8Anmf++jVq2torZDHCuFJz1qaihyb3Y1FLYKKKKkYUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFAH//2Q==',
 'valqua-8590':'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/4QBaRXhpZgAATU0AKgAAAAgABQMBAAUAAAABAAAASgMDAAEAAAABAAAAAFEQAAEAAAABAQAAAFERAAQAAAABAAAOw1ESAAQAAAABAAAOwwAAAAAAAYagAACxj//bAEMABwUGBgYFBwYGBggIBwkLEgwLCgoLFxARDRIbFxwcGhcaGR0hKiQdHyggGRolMiUoLC0vMC8dIzQ4NC43Ki4vLv/bAEMBCAgICwoLFgwMFi4eGh4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLv/AABEIAUAB4AMBIgACEQEDEQH/xAAfAAABBQEBAQEBAQAAAAAAAAAAAQIDBAUGBwgJCgv/xAC1EAACAQMDAgQDBQUEBAAAAX0BAgMABBEFEiExQQYTUWEHInEUMoGRoQgjQrHBFVLR8CQzYnKCCQoWFxgZGiUmJygpKjQ1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4eLj5OXm5+jp6vHy8/T19vf4+fr/xAAfAQADAQEBAQEBAQEBAAAAAAAAAQIDBAUGBwgJCgv/xAC1EQACAQIEBAMEBwUEBAABAncAAQIDEQQFITEGEkFRB2FxEyIygQgUQpGhscEJIzNS8BVictEKFiQ04SXxFxgZGiYnKCkqNTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqCg4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2dri4+Tl5ufo6ery8/T19vf4+fr/2gAMAwEAAhEDEQA/APpGiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiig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',
 'valqua-m590':'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/4QBaRXhpZgAATU0AKgAAAAgABQMBAAUAAAABAAAASgMDAAEAAAABAAAAAFEQAAEAAAABAQAAAFERAAQAAAABAAAOw1ESAAQAAAABAAAOwwAAAAAAAYagAACxj//bAEMABwUGBgYFBwYGBggIBwkLEgwLCgoLFxARDRIbFxwcGhcaGR0hKiQdHyggGRolMiUoLC0vMC8dIzQ4NC43Ki4vLv/bAEMBCAgICwoLFgwMFi4eGh4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLv/AABEIAUAB4AMBIgACEQEDEQH/xAAfAAABBQEBAQEBAQAAAAAAAAAAAQIDBAUGBwgJCgv/xAC1EAACAQMDAgQDBQUEBAAAAX0BAgMABBEFEiExQQYTUWEHInEUMoGRoQgjQrHBFVLR8CQzYnKCCQoWFxgZGiUmJygpKjQ1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4eLj5OXm5+jp6vHy8/T19vf4+fr/xAAfAQADAQEBAQEBAQEBAAAAAAAAAQIDBAUGBwgJCgv/xAC1EQACAQIEBAMEBwUEBAABAncAAQIDEQQFITEGEkFRB2FxEyIygQgUQpGhscEJIzNS8BVictEKFiQ04SXxFxgZGiYnKCkqNTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqCg4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2dri4+Tl5ufo6ery8/T19vf4+fr/2gAMAwEAAhEDEQA/APpGiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKbvT++v50P9xvoa+bNUkmGp3f7+X/Wt/y0Pr9a68LhfrDavaxz4iv7K2l7n0nvT++v50b0/vr+dfMQlm/57zf9/D/jTvNm/wCe83/fw/412f2V/f8Aw/4JzfX/AO7+J9N70/vr+dG9P76/nXzIJZv+e83/AH8P+NL5k3/Peb/v4f8AGj+yv734f8EPr/8Ad/E+mt6f31/Ojen99fzr5mEs3/Peb/v4f8aXzZv+e8v/AH8NH9lf3vw/4IfX/wC7+J9Mb0/vr+dG9P76/nXzR5k3/Peb/v4aXzJv+e83/fZ/xo/sr+9+H/BD6/8A3fxPpben99fzo3p/fX86+ahLN/z3m/7+Gl82b/nvN/38NH9lf3vw/wCCH9of3fxPpTen99fzo3p/fX86+bBLNj/Xy/8AfZpfNm/57y/9/DS/sv8Avfh/wR/X/wC7+J9Jb0/vr+dG9P76/nXzcJJv+e0v/fZoMk3/AD2l/wC+zR/Zf978P+CH1/8Au/ifSO9P76/nRvT++v5183CSb/ntL/32aXzJv+e0v/fZo/sv+9+H/BE8f/d/E+kN6f31/Ojen99fzr5v8yb/AJ7S/wDfZpRJN/z2l/77NH9l/wB78P8Agh/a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'
};
const verifiedProductImages = {
  'klinger-maxiflex-ptfe': 'assets/spiral-wound/klinger-maxiflex-ptfe.webp',
  'klinger-maxiflex-rj': 'assets/spiral-wound/klinger-maxiflex-rj.jpg',
  'garlock-thermapur-rwi': 'assets/spiral-wound/garlock-thermapur-rwi.png',
  'garlock-flexseal-heatshield': 'assets/spiral-wound/garlock-flexseal-heatshield.jpg',
  'taehwa-th4060': 'assets/spiral-wound/taehwa-th4060.png',
  'taehwa-th4061': 'assets/spiral-wound/taehwa-th4061.png',
  'taehwa-th4062': 'assets/spiral-wound/taehwa-th4062.png',
  'taehwa-th4063': 'assets/spiral-wound/taehwa-th4063.png',
  'taehwa-th4064-fsg': 'assets/spiral-wound/taehwa-th4064-fsg.png',
  'kukil-kig-100': 'assets/spiral-wound/kukil-kig-100.png',
  'kukil-kig-200': 'assets/spiral-wound/kukil-kig-200.png',
  'kukil-kig-300': 'assets/spiral-wound/kukil-kig-300.png',
  'kukil-kig-400': 'assets/spiral-wound/kukil-kig-400.png',
  'kukil-kig-500': 'assets/spiral-wound/kukil-kig-500.png',
  'sunwel-sw600-r': 'assets/spiral-wound/sunwell-sw600-r.webp',
  'sunwel-sw600-ir': 'assets/spiral-wound/sunwell-sw600-ir.webp',
  'sunwel-sw600-cg': 'assets/spiral-wound/sunwell-sw600-cg.webp',
  'sunwel-sw600-cgi': 'assets/spiral-wound/sunwell-sw600-cgi.webp',
  'sunwel-sw600-he': 'assets/spiral-wound/sunwell-sw600-he.jpg'
};
const verifiedImageSources = {
  'klinger-maxiflex-ptfe': 'https://eng.klinger.nl/product-detail/77/buitenring-met-element-en-binnenring-316l-din-standaard',
  'klinger-maxiflex-rj': 'https://www.klinger.com.au/products/gaskets/metallic-gaskets/spiral-wound-gasket/',
  'garlock-thermapur-rwi': 'https://legacy.garlock.com/en/products/metallic-gaskets-featuring-therma-pur',
  'garlock-flexseal-heatshield': 'https://www.garlock.com/product/hs03580308003',
  'taehwa-th4060': 'https://taehwa.onplusweb.com/TH4060',
  'taehwa-th4061': 'https://taehwa.onplusweb.com/TH4061',
  'taehwa-th4062': 'https://taehwa.onplusweb.com/TH4062',
  'taehwa-th4063': 'https://taehwa.onplusweb.com/TH4063',
  'taehwa-th4064-fsg': 'https://taehwa.onplusweb.com/TH4064',
  'kukil-kig-100': 'https://kukil7534.cafe24.com/en/theme/basic/sub/product/sub01_04_03.php',
  'kukil-kig-200': 'https://kukil7534.cafe24.com/en/theme/basic/sub/product/sub01_04_04.php',
  'kukil-kig-300': 'https://kukil7534.cafe24.com/en/theme/basic/sub/product/sub01_04_05.php',
  'kukil-kig-400': 'https://kukil7534.cafe24.com/en/theme/basic/sub/product/sub01_04_02.php',
  'kukil-kig-500': 'https://kukil7534.cafe24.com/en/theme/basic/sub/product/sub01_04_06.php',
  'sunwel-sw600-r': 'https://nb-sunwellseals.en.made-in-china.com/product/TvpxKrtAawWb/China-Standard-Spiral-Wound-Gaskets-Basic-Type.html',
  'sunwel-sw600-ir': 'https://nb-sunwellseals.en.made-in-china.com/product/iXEmCzjKnUWe/China-Spiral-Wound-Gaskets.html',
  'sunwel-sw600-cg': 'https://nb-sunwellseals.en.made-in-china.com/product/NvBQmAeOHJcT/China-Spiral-Wound-Gasket-with-Outer-Ring-SUNWELL-SW600-.html',
  'sunwel-sw600-cgi': 'https://nb-sunwellseals.en.made-in-china.com/product/uXYJzQPcbZWd/China-Spiral-Wound-Gasket-with-Inner-Ring-and-Outer-Ring.html',
  'sunwel-sw600-he': 'https://www.sunwellseals.com/spiral-wound-gasket/spiral-wound-gasket-for-heat-exchangers.html'
};
products.forEach(product=>{
  product.image=verifiedProductImages[product.id]||officialImages[product.id]||product.image;
  if(verifiedImageSources[product.id]) product.image_source_url=verifiedImageSources[product.id];
});
root.SPIRAL_WOUND_DATA = {
  version: '2026-11-10-complete-spiral-wound-images',
  sources,
  products
};
})(typeof window !== 'undefined' ? window : globalThis);
