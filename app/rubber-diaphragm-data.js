(function(root){'use strict';
root.RUBBER_DIAPHRAGM_DATA={
  "version": "2026-11-20-database",
  "generated_from": "database/catalogs/industrial/rubber-diaphragm/products.json",
  "ordering_source": {
    "title": "Garlock ONE-UP Pump Diaphragm Ordering Catalogue DIA 6-3 (February 2020)",
    "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock_DIA_6-3_ONE-UP_Diaphragm_02.2020_EN-NA.pdf",
    "pages": "4-23",
    "rules": [
      "One object represents one published logical product/order row.",
      "Model text split across printed lines is joined into the model field; backing-code continuations are joined to the corresponding backing field.",
      "Header, footnote and dimension rows are excluded from ordering rows.",
      "PA-prefixed codes identify industrial ONE-UP configurations; GY-prefixed codes identify FDA-compliant GYLON ONE-UP configurations as stated by the catalogue.",
      "Call Garlock, N/A and TBD are retained literally and are not converted into inferred availability."
    ]
  },
  "products": [
    {
      "id": "inem-rolling-diaphragms",
      "name": "INEM Rolling Diaphragms",
      "brand": "INEM",
      "model": "Rolling Diaphragms",
      "description": "Màng cuộn (rolling diaphragm) — họ sản phẩm INEM chế tạo theo bản vẽ / mẫu.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "kind": "formed-diaphragm",
      "product_level": "manufacturer-named family",
      "tables": [
        {
          "id": "inem-rolling-diaphragm-model-table",
          "title": "Rolling Diaphragms — model dimensions",
          "columns": [
            "Model",
            "a",
            "b",
            "c",
            "d",
            "e",
            "f",
            "g",
            "h",
            "i",
            "Thickness(mm)"
          ],
          "rows": [
            [
              "250",
              "12×Φ8",
              "250Φ",
              "188Φ",
              "R7",
              "R9",
              "44",
              "16Φ",
              "50Φ",
              "178Φ",
              "2"
            ],
            [
              "290",
              "16×Φ8",
              "292Φ",
              "224.5Φ",
              "R8.5",
              "R10",
              "48.5",
              "16Φ",
              "60Φ",
              "215Φ",
              "2"
            ],
            [
              "370",
              "20×Φ8",
              "370Φ",
              "290Φ",
              "R8.3",
              "R12",
              "68.5",
              "16Φ",
              "60Φ",
              "276Φ",
              "3.7"
            ],
            [
              "480",
              "20×Φ12",
              "480Φ",
              "375Φ",
              "R10",
              "R15",
              "97",
              "28Φ",
              "100Φ",
              "360Φ",
              "4"
            ],
            [
              "550",
              "24×Φ12",
              "550Φ",
              "441Φ",
              "R10",
              "R19",
              "120",
              "28Φ",
              "100Φ",
              "322Φ",
              "4"
            ]
          ],
          "note": [
            "Literal strings retained; drawing/table does not print a common unit for a–i, while thickness is explicitly mm."
          ],
          "notes": [],
          "source": {
            "title": "INEM Diaphragm Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
            "pdf_page": 7,
            "printed_page": "04"
          }
        },
        {
          "id": "inem-rolling-diaphragm-d-model-table",
          "title": "Rolling Diaphragms — D-model dimensions",
          "columns": [
            "Model",
            "a",
            "b",
            "c",
            "d",
            "e",
            "f",
            "g",
            "h",
            "i",
            "j",
            "k",
            "l",
            "m",
            "n",
            "Thickness(mm)"
          ],
          "rows": [
            [
              "1D",
              "12×Φ9",
              "215±0.2",
              "235",
              "173.4",
              "149.7",
              "48",
              "10.5",
              "R9.5",
              "R8",
              "R6",
              "2±0.2",
              "28.5",
              "32.5",
              "22.5",
              "2"
            ],
            [
              "2D",
              "12×Φ8.5",
              "248±0.2",
              "270",
              "198.2",
              "170",
              "48",
              "10.5",
              "R12",
              "R8",
              "R14",
              "2±0.2",
              "32.5",
              "38.5",
              "28.5",
              "2"
            ],
            [
              "3D",
              "16×Φ8.5",
              "305±0.3",
              "324",
              "251",
              "218",
              "86",
              "15.2",
              "R10",
              "R12",
              "R10",
              "3±0.2",
              "40",
              "49",
              "34",
              "3.7"
            ],
            [
              "4D",
              "16×Φ11",
              "405±0.5",
              "430",
              "334",
              "290",
              "84",
              "19",
              "R10",
              "R15",
              "R11",
              "4",
              "52",
              "63",
              "44",
              "4"
            ]
          ],
          "note": [
            "Literal strings retained; drawing/table does not print a common unit for a–n, while thickness is explicitly mm."
          ],
          "notes": [],
          "source": {
            "title": "INEM Diaphragm Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
            "pdf_page": 7,
            "printed_page": "04"
          }
        }
      ],
      "conflicts": [],
      "capabilities": [
        {
          "facts": [
            "Diaphragm is described as a thin-film core part used in valves, pumps, flow meters and other devices.",
            "INEM states that diaphragm thickness and reinforced-fibre position are adjusted to the purpose of use.",
            "INEM states that it supplies standard and non-standard diaphragms through customer-specific design.",
            "Temperature, fluid and pressure are listed as external factors used to suggest a diaphragm."
          ],
          "scope": "manufacturer-wide design and selection capability; not a finished-family operating limit",
          "sources": [
            {
              "title": "INEM Diaphragm Catalogue (English)",
              "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
              "pdf_page": 5,
              "printed_page": "02"
            }
          ],
          "tables": []
        },
        {
          "facts": [
            "Rubber sheet and reinforced fabric are prepared before moulding and vulcanisation.",
            "Vulcanisation time, temperature and pressure are monitored and recorded for future reference.",
            "The finished diaphragm receives a final inspection and is described as traceable."
          ],
          "scope": "manufacturer-wide production process",
          "sources": [
            {
              "title": "INEM Diaphragm Catalogue (English)",
              "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
              "pdf_page": 6,
              "printed_page": "03"
            }
          ],
          "tables": []
        },
        {
          "facts": [
            "The brochure states an overall synthetic-rubber material temperature span from -60°C to +280°C.",
            "It states resistance to nearly all liquids and gases in use and references DVGW, KTW/WRC and BGA/FDA requirements.",
            "Fabric selection checkpoints are operating pressure, frequency (Hz) and temperature."
          ],
          "scope": "material portfolio and selection guidance; values must not be treated as operating limits for every formed diaphragm",
          "sources": [
            {
              "title": "INEM Diaphragm Catalogue (English)",
              "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
              "pdf_page": 10,
              "printed_page": "07"
            },
            {
              "title": "INEM Diaphragm Catalogue (English)",
              "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
              "pdf_page": 11,
              "printed_page": "08"
            }
          ],
          "tables": [
            {
              "id": "inem-elastomer-characteristics",
              "title": "Characteristics of the Elastomers",
              "columns": [
                "Material",
                "Code",
                "Compression Set Resistance",
                "Hardness (Shore A)",
                "Tensile strength(psi)",
                "Elongation",
                "Max Temperature",
                "Resilience",
                "usageMarker"
              ],
              "rows": [
                [
                  "Butyl",
                  "IIR",
                  "GOOD",
                  "30-100",
                  "2000+",
                  "300-800",
                  "120℃",
                  "EXCELLENT",
                  "generally used"
                ],
                [
                  "Chloropene",
                  "CR",
                  "FAIR-GOOD",
                  "40-95",
                  "2000-3000",
                  "650-850",
                  "121℃",
                  "EXCELLENT",
                  "generally used"
                ],
                [
                  "Styrene butadyene",
                  "SBR",
                  "GOOD",
                  "40-100",
                  "2000+",
                  "400-500",
                  "100℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Ethylene propylene",
                  "EPDM",
                  "FAIR",
                  "30-90",
                  "1500-3000",
                  "200-800",
                  "200℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Fluoro Carbon",
                  "FKM",
                  "GOOD-EXCEL.",
                  "50-95",
                  "1500-3000",
                  "100-450",
                  "280℃",
                  "FAIR",
                  "specially used"
                ],
                [
                  "Fluoro Silicone",
                  "FVMQ",
                  "FAIR-GOOD",
                  "35-80",
                  "350-850",
                  "100-500",
                  "235℃",
                  "GOOD",
                  "specially used"
                ],
                [
                  "Nitrile",
                  "NBR",
                  "GOOD",
                  "20-90",
                  "1000-3500",
                  "400-600",
                  "160℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Hydrogenated Nitrile",
                  "HNBR",
                  "EXCELLENT",
                  "30-95",
                  "1500-3500",
                  "90-550",
                  "180℃",
                  "GOOD",
                  "specially used"
                ],
                [
                  "Epichlorohydrine ethylene oxide",
                  "ECO",
                  "FAIR-GOOD",
                  "30-95",
                  "1500-2000",
                  "300-400",
                  "140℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Silicone",
                  "VMQ",
                  "GOOD-EXCEL.",
                  "25-90",
                  "600-1500",
                  "90-900",
                  "240℃",
                  "POOR-EXCEL.",
                  "specially used"
                ],
                [
                  "Natural rubber",
                  "NR",
                  "GOOD",
                  "30-100",
                  "4000+",
                  "300-500",
                  "110℃",
                  "EXCELLENT",
                  "generally used"
                ],
                [
                  "Urethane",
                  "AU/EU",
                  "FAIR",
                  "60-100 / 45-75 (Durometer D)",
                  "3000-9000",
                  "270-800",
                  "82℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Acrylate rubber",
                  "ACM",
                  "POOR",
                  "40-90",
                  "500-2500",
                  "100-450",
                  "177℃",
                  "FAIR",
                  "generally used"
                ],
                [
                  "Ethylene acrylate",
                  "AEM",
                  "GOOD",
                  "35-95",
                  "500-3000",
                  "200-850",
                  "150℃",
                  "GOOD",
                  "generally used"
                ]
              ],
              "note": [],
              "notes": [],
              "source": {
                "title": "INEM Diaphragm Catalogue (English)",
                "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
                "pdf_page": 10,
                "printed_page": "07"
              }
            },
            {
              "id": "inem-fabric-characteristics",
              "title": "Fabric Characteristics",
              "columns": [
                "Fabric",
                "Tensile Strength",
                "Maximum Temperature",
                "Fabric Gauge (mm)",
                "General Physical Properties"
              ],
              "rows": [
                [
                  "Cotton",
                  "Fair",
                  "170℃",
                  "0.3~1.1",
                  "Weak acids resistance, excellent organic solvents resistance"
                ],
                [
                  "Polyester",
                  "Fair",
                  "170℃",
                  "0.3~1.0",
                  "Light weight, general purpose, high stability"
                ],
                [
                  "Polyamide(Nylon)",
                  "Excellent",
                  "200℃",
                  "0.2~0.7",
                  "High strength, high temperature, good abrasion resistance"
                ],
                [
                  "Polyaramid(NOMEX)",
                  "Excellent",
                  "260℃",
                  "0.3~0.8",
                  "High temperature, mildew resistance"
                ],
                [
                  "Polyaramid(KEVLAR)",
                  "Excellent",
                  "400℃",
                  "0.3~1.1",
                  "Extreme temperature, extreme strength"
                ],
                [
                  "Nitrile coated polyester",
                  "Fair",
                  "120℃",
                  "0.3~1.0",
                  "Good formability"
                ],
                [
                  "Nitrile coated Nylon",
                  "Good",
                  "120℃",
                  "0.2~0.7",
                  "High strength, good formability"
                ],
                [
                  "FKM coated polyester",
                  "Fair",
                  "150℃",
                  "0.3~1.0",
                  "Good chemical resistance"
                ],
                [
                  "EPDM coated Polyester",
                  "Fair",
                  "150℃",
                  "0.3~1.0",
                  "General purpose, high stability"
                ],
                [
                  "EPDM coated Nylon",
                  "Good",
                  "120℃",
                  "0.2~0.7",
                  "Special purpose, high strength, high stability"
                ]
              ],
              "note": [],
              "notes": [],
              "source": {
                "title": "INEM Diaphragm Catalogue (English)",
                "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
                "pdf_page": 11,
                "printed_page": "08"
              }
            }
          ]
        }
      ],
      "manufacturer_evidence": [
        {
          "id": "inem-overview-application-labels",
          "manufacturer": "INEM",
          "applicationLabels": [
            "Compressor",
            "Flat Diaphragm",
            "For wheel disc",
            "Thread pin(screw) Diaphragm",
            "Brake Cylinder Unit",
            "For axle disc"
          ],
          "treatment": "Page-level labels only; not automatically assigned to every INEM product family.",
          "source": {
            "source": "INEM Diaphragm Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
            "pdf_page": 5,
            "printed_page": "02"
          }
        },
        {
          "id": "inem-turbine-diaphragm-reverse-engineering",
          "manufacturer": "INEM",
          "application": "Nuclear power plant turbine part",
          "facts": [
            "Reverse engineering of a diaphragm through a real-scale method.",
            "Model design and product production are shown for approximately three specimens.",
            "The spread includes designed-diaphragm images."
          ],
          "source": {
            "source": "INEM Company Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/h34/hce/9569553448990/INEM%20Catalogue%28English%29.pdf",
            "pdf_page": 10,
            "printed_page": "18-19"
          }
        },
        {
          "id": "inem-ilshin-valve-nuclear-diaphragm",
          "manufacturer": "INEM",
          "application": "Ilshin Valve nuclear-power-plant diaphragm",
          "facts": [
            "Equipment qualification testing is stated.",
            "The catalogue claims a longer lifetime, 22-times radiation and an affordable price.",
            "The catalogue states use in a UAE nuclear power plant."
          ],
          "source": {
            "source": "INEM Company Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/h34/hce/9569553448990/INEM%20Catalogue%28English%29.pdf",
            "pdf_page": 10,
            "printed_page": "18-19"
          }
        },
        {
          "id": "inem-ss-valve-flex-test",
          "manufacturer": "INEM",
          "application": "S&S Valve diaphragm flex test",
          "facts": [
            "After 20,000 cycles no defect is reported.",
            "After 100,000 cycles small chips are reported without functional defect.",
            "The catalogue compares an existing-product result after 50,000 cycles with INEM having no defect after 100,000 cycles."
          ],
          "source": {
            "source": "INEM Company Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/h34/hce/9569553448990/INEM%20Catalogue%28English%29.pdf",
            "pdf_page": 10,
            "printed_page": "18-19"
          }
        }
      ],
      "evidence": [],
      "selection_inputs": [],
      "omissions": [
        "Catalogue does not publish rubber compound, fabric construction, pressure rating, frequency, fluid compatibility or cycle life for this family.",
        "Dimensional columns a–n are not assigned a common printed unit; no unit was inferred."
      ],
      "compatible_pumps": [],
      "pump_row_ids": [],
      "notes": [
        "2026-11-20: đưa từ database/_incoming/rubber-diaphragm/inem-garlock-research.json (Codex nghiên cứu 2026-11-20); giá trị giữ nguyên chuỗi catalogue, chưa đối chiếu lại toàn bộ."
      ],
      "applications": [],
      "spec": {
        "publishedCharacteristics": [
          "pressure loadable only on molding",
          "Few changes in effective area",
          "very large stroke",
          "possible low hysteresis",
          "for devices of reduced size",
          "design part for sealing function",
          "long working lifetime",
          "no stick-slip effect"
        ]
      },
      "image": "assets/rubber-diaphragm/inem-rolling-diaphragms.webp",
      "sources": [
        {
          "title": "INEM Diaphragm Catalogue (English)",
          "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
          "page": 7,
          "notes": "trang in 04; manufacturer-issued brochure"
        },
        {
          "title": "KIDUCO — đại diện INEM tại Việt Nam",
          "url": "https://www.kiduco.com.vn/kien-dung-kiduco-dai-dien-thuong-hieu-inem-tai-viet-nam",
          "page": null,
          "notes": "KIDUCO commercial relationship"
        }
      ],
      "updated_at": "2026-11-20"
    },
    {
      "id": "inem-threaded-pin-screw-diaphragms",
      "name": "INEM Threaded pin(screw) Diaphragms",
      "brand": "INEM",
      "model": "Threaded pin(screw) Diaphragms",
      "description": "Màng có chốt ren (threaded pin / screw diaphragm) — họ sản phẩm INEM.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "kind": "formed-diaphragm",
      "product_level": "manufacturer-named family",
      "tables": [
        {
          "id": "inem-threaded-pin-square-table",
          "title": "Threaded pin(screw) Diaphragms — square flange",
          "columns": [
            "Valve Size(mm)",
            "A",
            "B",
            "C",
            "D",
            "T1",
            "T2",
            "H1",
            "H2",
            "h"
          ],
          "rows": [
            [
              "DN 20(3/4”)",
              "62",
              "58",
              "45",
              "40",
              "4.6",
              "0.9",
              "10.6",
              "3.3",
              "9"
            ],
            [
              "DN 25(1”)",
              "70",
              "67",
              "54",
              "46",
              "4.8",
              "1",
              "11.3",
              "5.4",
              "9.5"
            ],
            [
              "DN 40(1.5”)",
              "102",
              "91",
              "71",
              "65",
              "6",
              "1.2",
              "15.7",
              "7.9",
              "11"
            ],
            [
              "DN 50(2”)",
              "125",
              "105",
              "86",
              "78",
              "6.4",
              "1.2",
              "19.6",
              "7.5",
              "12.5"
            ],
            [
              "DN 65(2.5”)",
              "164",
              "131",
              "102",
              "95",
              "7.5",
              "1.2",
              "21.2",
              "9",
              "14.3"
            ],
            [
              "DN 80(3”)",
              "187",
              "155",
              "127",
              "115",
              "7.4",
              "1.2",
              "27.1",
              "9.4",
              "20"
            ]
          ],
          "note": [
            "Valve-size header explicitly uses mm and inch nominal sizes; dimensional columns are reproduced literally without adding an inferred unit."
          ],
          "notes": [],
          "source": {
            "title": "INEM Diaphragm Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
            "pdf_page": 8,
            "printed_page": "05"
          }
        },
        {
          "id": "inem-threaded-pin-round-table",
          "title": "Threaded pin(screw) Diaphragms — round flange",
          "columns": [
            "Valve Size(mm)",
            "a",
            "b",
            "c",
            "d",
            "e",
            "f",
            "g",
            "h"
          ],
          "rows": [
            [
              "DN 20(3/4”)",
              "62",
              "58",
              "45",
              "40",
              "4.6",
              "0.9",
              "10.6",
              "3.3"
            ],
            [
              "DN 25(1”)",
              "70",
              "67",
              "54",
              "46",
              "4.8",
              "1",
              "11.3",
              "5.4"
            ]
          ],
          "note": [
            "Valve-size header explicitly uses mm and inch nominal sizes; dimensional columns are reproduced literally without adding an inferred unit."
          ],
          "notes": [],
          "source": {
            "title": "INEM Diaphragm Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
            "pdf_page": 8,
            "printed_page": "05"
          }
        }
      ],
      "conflicts": [],
      "capabilities": [
        {
          "facts": [
            "Diaphragm is described as a thin-film core part used in valves, pumps, flow meters and other devices.",
            "INEM states that diaphragm thickness and reinforced-fibre position are adjusted to the purpose of use.",
            "INEM states that it supplies standard and non-standard diaphragms through customer-specific design.",
            "Temperature, fluid and pressure are listed as external factors used to suggest a diaphragm."
          ],
          "scope": "manufacturer-wide design and selection capability; not a finished-family operating limit",
          "sources": [
            {
              "title": "INEM Diaphragm Catalogue (English)",
              "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
              "pdf_page": 5,
              "printed_page": "02"
            }
          ],
          "tables": []
        },
        {
          "facts": [
            "Rubber sheet and reinforced fabric are prepared before moulding and vulcanisation.",
            "Vulcanisation time, temperature and pressure are monitored and recorded for future reference.",
            "The finished diaphragm receives a final inspection and is described as traceable."
          ],
          "scope": "manufacturer-wide production process",
          "sources": [
            {
              "title": "INEM Diaphragm Catalogue (English)",
              "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
              "pdf_page": 6,
              "printed_page": "03"
            }
          ],
          "tables": []
        },
        {
          "facts": [
            "The brochure states an overall synthetic-rubber material temperature span from -60°C to +280°C.",
            "It states resistance to nearly all liquids and gases in use and references DVGW, KTW/WRC and BGA/FDA requirements.",
            "Fabric selection checkpoints are operating pressure, frequency (Hz) and temperature."
          ],
          "scope": "material portfolio and selection guidance; values must not be treated as operating limits for every formed diaphragm",
          "sources": [
            {
              "title": "INEM Diaphragm Catalogue (English)",
              "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
              "pdf_page": 10,
              "printed_page": "07"
            },
            {
              "title": "INEM Diaphragm Catalogue (English)",
              "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
              "pdf_page": 11,
              "printed_page": "08"
            }
          ],
          "tables": [
            {
              "id": "inem-elastomer-characteristics",
              "title": "Characteristics of the Elastomers",
              "columns": [
                "Material",
                "Code",
                "Compression Set Resistance",
                "Hardness (Shore A)",
                "Tensile strength(psi)",
                "Elongation",
                "Max Temperature",
                "Resilience",
                "usageMarker"
              ],
              "rows": [
                [
                  "Butyl",
                  "IIR",
                  "GOOD",
                  "30-100",
                  "2000+",
                  "300-800",
                  "120℃",
                  "EXCELLENT",
                  "generally used"
                ],
                [
                  "Chloropene",
                  "CR",
                  "FAIR-GOOD",
                  "40-95",
                  "2000-3000",
                  "650-850",
                  "121℃",
                  "EXCELLENT",
                  "generally used"
                ],
                [
                  "Styrene butadyene",
                  "SBR",
                  "GOOD",
                  "40-100",
                  "2000+",
                  "400-500",
                  "100℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Ethylene propylene",
                  "EPDM",
                  "FAIR",
                  "30-90",
                  "1500-3000",
                  "200-800",
                  "200℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Fluoro Carbon",
                  "FKM",
                  "GOOD-EXCEL.",
                  "50-95",
                  "1500-3000",
                  "100-450",
                  "280℃",
                  "FAIR",
                  "specially used"
                ],
                [
                  "Fluoro Silicone",
                  "FVMQ",
                  "FAIR-GOOD",
                  "35-80",
                  "350-850",
                  "100-500",
                  "235℃",
                  "GOOD",
                  "specially used"
                ],
                [
                  "Nitrile",
                  "NBR",
                  "GOOD",
                  "20-90",
                  "1000-3500",
                  "400-600",
                  "160℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Hydrogenated Nitrile",
                  "HNBR",
                  "EXCELLENT",
                  "30-95",
                  "1500-3500",
                  "90-550",
                  "180℃",
                  "GOOD",
                  "specially used"
                ],
                [
                  "Epichlorohydrine ethylene oxide",
                  "ECO",
                  "FAIR-GOOD",
                  "30-95",
                  "1500-2000",
                  "300-400",
                  "140℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Silicone",
                  "VMQ",
                  "GOOD-EXCEL.",
                  "25-90",
                  "600-1500",
                  "90-900",
                  "240℃",
                  "POOR-EXCEL.",
                  "specially used"
                ],
                [
                  "Natural rubber",
                  "NR",
                  "GOOD",
                  "30-100",
                  "4000+",
                  "300-500",
                  "110℃",
                  "EXCELLENT",
                  "generally used"
                ],
                [
                  "Urethane",
                  "AU/EU",
                  "FAIR",
                  "60-100 / 45-75 (Durometer D)",
                  "3000-9000",
                  "270-800",
                  "82℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Acrylate rubber",
                  "ACM",
                  "POOR",
                  "40-90",
                  "500-2500",
                  "100-450",
                  "177℃",
                  "FAIR",
                  "generally used"
                ],
                [
                  "Ethylene acrylate",
                  "AEM",
                  "GOOD",
                  "35-95",
                  "500-3000",
                  "200-850",
                  "150℃",
                  "GOOD",
                  "generally used"
                ]
              ],
              "note": [],
              "notes": [],
              "source": {
                "title": "INEM Diaphragm Catalogue (English)",
                "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
                "pdf_page": 10,
                "printed_page": "07"
              }
            },
            {
              "id": "inem-fabric-characteristics",
              "title": "Fabric Characteristics",
              "columns": [
                "Fabric",
                "Tensile Strength",
                "Maximum Temperature",
                "Fabric Gauge (mm)",
                "General Physical Properties"
              ],
              "rows": [
                [
                  "Cotton",
                  "Fair",
                  "170℃",
                  "0.3~1.1",
                  "Weak acids resistance, excellent organic solvents resistance"
                ],
                [
                  "Polyester",
                  "Fair",
                  "170℃",
                  "0.3~1.0",
                  "Light weight, general purpose, high stability"
                ],
                [
                  "Polyamide(Nylon)",
                  "Excellent",
                  "200℃",
                  "0.2~0.7",
                  "High strength, high temperature, good abrasion resistance"
                ],
                [
                  "Polyaramid(NOMEX)",
                  "Excellent",
                  "260℃",
                  "0.3~0.8",
                  "High temperature, mildew resistance"
                ],
                [
                  "Polyaramid(KEVLAR)",
                  "Excellent",
                  "400℃",
                  "0.3~1.1",
                  "Extreme temperature, extreme strength"
                ],
                [
                  "Nitrile coated polyester",
                  "Fair",
                  "120℃",
                  "0.3~1.0",
                  "Good formability"
                ],
                [
                  "Nitrile coated Nylon",
                  "Good",
                  "120℃",
                  "0.2~0.7",
                  "High strength, good formability"
                ],
                [
                  "FKM coated polyester",
                  "Fair",
                  "150℃",
                  "0.3~1.0",
                  "Good chemical resistance"
                ],
                [
                  "EPDM coated Polyester",
                  "Fair",
                  "150℃",
                  "0.3~1.0",
                  "General purpose, high stability"
                ],
                [
                  "EPDM coated Nylon",
                  "Good",
                  "120℃",
                  "0.2~0.7",
                  "Special purpose, high strength, high stability"
                ]
              ],
              "note": [],
              "notes": [],
              "source": {
                "title": "INEM Diaphragm Catalogue (English)",
                "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
                "pdf_page": 11,
                "printed_page": "08"
              }
            }
          ]
        }
      ],
      "manufacturer_evidence": [
        {
          "id": "inem-overview-application-labels",
          "manufacturer": "INEM",
          "applicationLabels": [
            "Compressor",
            "Flat Diaphragm",
            "For wheel disc",
            "Thread pin(screw) Diaphragm",
            "Brake Cylinder Unit",
            "For axle disc"
          ],
          "treatment": "Page-level labels only; not automatically assigned to every INEM product family.",
          "source": {
            "source": "INEM Diaphragm Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
            "pdf_page": 5,
            "printed_page": "02"
          }
        },
        {
          "id": "inem-turbine-diaphragm-reverse-engineering",
          "manufacturer": "INEM",
          "application": "Nuclear power plant turbine part",
          "facts": [
            "Reverse engineering of a diaphragm through a real-scale method.",
            "Model design and product production are shown for approximately three specimens.",
            "The spread includes designed-diaphragm images."
          ],
          "source": {
            "source": "INEM Company Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/h34/hce/9569553448990/INEM%20Catalogue%28English%29.pdf",
            "pdf_page": 10,
            "printed_page": "18-19"
          }
        },
        {
          "id": "inem-ilshin-valve-nuclear-diaphragm",
          "manufacturer": "INEM",
          "application": "Ilshin Valve nuclear-power-plant diaphragm",
          "facts": [
            "Equipment qualification testing is stated.",
            "The catalogue claims a longer lifetime, 22-times radiation and an affordable price.",
            "The catalogue states use in a UAE nuclear power plant."
          ],
          "source": {
            "source": "INEM Company Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/h34/hce/9569553448990/INEM%20Catalogue%28English%29.pdf",
            "pdf_page": 10,
            "printed_page": "18-19"
          }
        },
        {
          "id": "inem-ss-valve-flex-test",
          "manufacturer": "INEM",
          "application": "S&S Valve diaphragm flex test",
          "facts": [
            "After 20,000 cycles no defect is reported.",
            "After 100,000 cycles small chips are reported without functional defect.",
            "The catalogue compares an existing-product result after 50,000 cycles with INEM having no defect after 100,000 cycles."
          ],
          "source": {
            "source": "INEM Company Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/h34/hce/9569553448990/INEM%20Catalogue%28English%29.pdf",
            "pdf_page": 10,
            "printed_page": "18-19"
          }
        }
      ],
      "evidence": [],
      "selection_inputs": [],
      "omissions": [
        "Catalogue does not publish rubber compound, fabric construction, pressure rating, frequency, fluid compatibility or cycle life for this family.",
        "The table does not print a common unit for dimensional columns; no unit was inferred."
      ],
      "compatible_pumps": [],
      "pump_row_ids": [],
      "notes": [
        "2026-11-20: đưa từ database/_incoming/rubber-diaphragm/inem-garlock-research.json (Codex nghiên cứu 2026-11-20); giá trị giữ nguyên chuỗi catalogue, chưa đối chiếu lại toàn bộ."
      ],
      "applications": [
        "compressor"
      ],
      "spec": {
        "mounting": "Uniformly fixed in the compressor by means of a threaded pin.",
        "publishedCharacteristic": "Force transfer is distributed onto the large area of the screw-thread flanks compared with a bayonet fitting."
      },
      "image": "assets/rubber-diaphragm/inem-threaded-pin-screw-diaphragms.webp",
      "sources": [
        {
          "title": "INEM Diaphragm Catalogue (English)",
          "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
          "page": 8,
          "notes": "trang in 05; manufacturer-issued brochure"
        },
        {
          "title": "KIDUCO — đại diện INEM tại Việt Nam",
          "url": "https://www.kiduco.com.vn/kien-dung-kiduco-dai-dien-thuong-hieu-inem-tai-viet-nam",
          "page": null,
          "notes": "KIDUCO commercial relationship"
        }
      ],
      "updated_at": "2026-11-20"
    },
    {
      "id": "inem-dished-diaphragms",
      "name": "INEM Dished Diaphragms",
      "brand": "INEM",
      "model": "Dished Diaphragms",
      "description": "Màng dạng chén (dished diaphragm) — họ sản phẩm INEM.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "kind": "formed-diaphragm",
      "product_level": "manufacturer-named family",
      "tables": [],
      "conflicts": [],
      "capabilities": [
        {
          "facts": [
            "Diaphragm is described as a thin-film core part used in valves, pumps, flow meters and other devices.",
            "INEM states that diaphragm thickness and reinforced-fibre position are adjusted to the purpose of use.",
            "INEM states that it supplies standard and non-standard diaphragms through customer-specific design.",
            "Temperature, fluid and pressure are listed as external factors used to suggest a diaphragm."
          ],
          "scope": "manufacturer-wide design and selection capability; not a finished-family operating limit",
          "sources": [
            {
              "title": "INEM Diaphragm Catalogue (English)",
              "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
              "pdf_page": 5,
              "printed_page": "02"
            }
          ],
          "tables": []
        },
        {
          "facts": [
            "Rubber sheet and reinforced fabric are prepared before moulding and vulcanisation.",
            "Vulcanisation time, temperature and pressure are monitored and recorded for future reference.",
            "The finished diaphragm receives a final inspection and is described as traceable."
          ],
          "scope": "manufacturer-wide production process",
          "sources": [
            {
              "title": "INEM Diaphragm Catalogue (English)",
              "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
              "pdf_page": 6,
              "printed_page": "03"
            }
          ],
          "tables": []
        },
        {
          "facts": [
            "The brochure states an overall synthetic-rubber material temperature span from -60°C to +280°C.",
            "It states resistance to nearly all liquids and gases in use and references DVGW, KTW/WRC and BGA/FDA requirements.",
            "Fabric selection checkpoints are operating pressure, frequency (Hz) and temperature."
          ],
          "scope": "material portfolio and selection guidance; values must not be treated as operating limits for every formed diaphragm",
          "sources": [
            {
              "title": "INEM Diaphragm Catalogue (English)",
              "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
              "pdf_page": 10,
              "printed_page": "07"
            },
            {
              "title": "INEM Diaphragm Catalogue (English)",
              "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
              "pdf_page": 11,
              "printed_page": "08"
            }
          ],
          "tables": [
            {
              "id": "inem-elastomer-characteristics",
              "title": "Characteristics of the Elastomers",
              "columns": [
                "Material",
                "Code",
                "Compression Set Resistance",
                "Hardness (Shore A)",
                "Tensile strength(psi)",
                "Elongation",
                "Max Temperature",
                "Resilience",
                "usageMarker"
              ],
              "rows": [
                [
                  "Butyl",
                  "IIR",
                  "GOOD",
                  "30-100",
                  "2000+",
                  "300-800",
                  "120℃",
                  "EXCELLENT",
                  "generally used"
                ],
                [
                  "Chloropene",
                  "CR",
                  "FAIR-GOOD",
                  "40-95",
                  "2000-3000",
                  "650-850",
                  "121℃",
                  "EXCELLENT",
                  "generally used"
                ],
                [
                  "Styrene butadyene",
                  "SBR",
                  "GOOD",
                  "40-100",
                  "2000+",
                  "400-500",
                  "100℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Ethylene propylene",
                  "EPDM",
                  "FAIR",
                  "30-90",
                  "1500-3000",
                  "200-800",
                  "200℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Fluoro Carbon",
                  "FKM",
                  "GOOD-EXCEL.",
                  "50-95",
                  "1500-3000",
                  "100-450",
                  "280℃",
                  "FAIR",
                  "specially used"
                ],
                [
                  "Fluoro Silicone",
                  "FVMQ",
                  "FAIR-GOOD",
                  "35-80",
                  "350-850",
                  "100-500",
                  "235℃",
                  "GOOD",
                  "specially used"
                ],
                [
                  "Nitrile",
                  "NBR",
                  "GOOD",
                  "20-90",
                  "1000-3500",
                  "400-600",
                  "160℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Hydrogenated Nitrile",
                  "HNBR",
                  "EXCELLENT",
                  "30-95",
                  "1500-3500",
                  "90-550",
                  "180℃",
                  "GOOD",
                  "specially used"
                ],
                [
                  "Epichlorohydrine ethylene oxide",
                  "ECO",
                  "FAIR-GOOD",
                  "30-95",
                  "1500-2000",
                  "300-400",
                  "140℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Silicone",
                  "VMQ",
                  "GOOD-EXCEL.",
                  "25-90",
                  "600-1500",
                  "90-900",
                  "240℃",
                  "POOR-EXCEL.",
                  "specially used"
                ],
                [
                  "Natural rubber",
                  "NR",
                  "GOOD",
                  "30-100",
                  "4000+",
                  "300-500",
                  "110℃",
                  "EXCELLENT",
                  "generally used"
                ],
                [
                  "Urethane",
                  "AU/EU",
                  "FAIR",
                  "60-100 / 45-75 (Durometer D)",
                  "3000-9000",
                  "270-800",
                  "82℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Acrylate rubber",
                  "ACM",
                  "POOR",
                  "40-90",
                  "500-2500",
                  "100-450",
                  "177℃",
                  "FAIR",
                  "generally used"
                ],
                [
                  "Ethylene acrylate",
                  "AEM",
                  "GOOD",
                  "35-95",
                  "500-3000",
                  "200-850",
                  "150℃",
                  "GOOD",
                  "generally used"
                ]
              ],
              "note": [],
              "notes": [],
              "source": {
                "title": "INEM Diaphragm Catalogue (English)",
                "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
                "pdf_page": 10,
                "printed_page": "07"
              }
            },
            {
              "id": "inem-fabric-characteristics",
              "title": "Fabric Characteristics",
              "columns": [
                "Fabric",
                "Tensile Strength",
                "Maximum Temperature",
                "Fabric Gauge (mm)",
                "General Physical Properties"
              ],
              "rows": [
                [
                  "Cotton",
                  "Fair",
                  "170℃",
                  "0.3~1.1",
                  "Weak acids resistance, excellent organic solvents resistance"
                ],
                [
                  "Polyester",
                  "Fair",
                  "170℃",
                  "0.3~1.0",
                  "Light weight, general purpose, high stability"
                ],
                [
                  "Polyamide(Nylon)",
                  "Excellent",
                  "200℃",
                  "0.2~0.7",
                  "High strength, high temperature, good abrasion resistance"
                ],
                [
                  "Polyaramid(NOMEX)",
                  "Excellent",
                  "260℃",
                  "0.3~0.8",
                  "High temperature, mildew resistance"
                ],
                [
                  "Polyaramid(KEVLAR)",
                  "Excellent",
                  "400℃",
                  "0.3~1.1",
                  "Extreme temperature, extreme strength"
                ],
                [
                  "Nitrile coated polyester",
                  "Fair",
                  "120℃",
                  "0.3~1.0",
                  "Good formability"
                ],
                [
                  "Nitrile coated Nylon",
                  "Good",
                  "120℃",
                  "0.2~0.7",
                  "High strength, good formability"
                ],
                [
                  "FKM coated polyester",
                  "Fair",
                  "150℃",
                  "0.3~1.0",
                  "Good chemical resistance"
                ],
                [
                  "EPDM coated Polyester",
                  "Fair",
                  "150℃",
                  "0.3~1.0",
                  "General purpose, high stability"
                ],
                [
                  "EPDM coated Nylon",
                  "Good",
                  "120℃",
                  "0.2~0.7",
                  "Special purpose, high strength, high stability"
                ]
              ],
              "note": [],
              "notes": [],
              "source": {
                "title": "INEM Diaphragm Catalogue (English)",
                "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
                "pdf_page": 11,
                "printed_page": "08"
              }
            }
          ]
        }
      ],
      "manufacturer_evidence": [
        {
          "id": "inem-overview-application-labels",
          "manufacturer": "INEM",
          "applicationLabels": [
            "Compressor",
            "Flat Diaphragm",
            "For wheel disc",
            "Thread pin(screw) Diaphragm",
            "Brake Cylinder Unit",
            "For axle disc"
          ],
          "treatment": "Page-level labels only; not automatically assigned to every INEM product family.",
          "source": {
            "source": "INEM Diaphragm Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
            "pdf_page": 5,
            "printed_page": "02"
          }
        },
        {
          "id": "inem-turbine-diaphragm-reverse-engineering",
          "manufacturer": "INEM",
          "application": "Nuclear power plant turbine part",
          "facts": [
            "Reverse engineering of a diaphragm through a real-scale method.",
            "Model design and product production are shown for approximately three specimens.",
            "The spread includes designed-diaphragm images."
          ],
          "source": {
            "source": "INEM Company Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/h34/hce/9569553448990/INEM%20Catalogue%28English%29.pdf",
            "pdf_page": 10,
            "printed_page": "18-19"
          }
        },
        {
          "id": "inem-ilshin-valve-nuclear-diaphragm",
          "manufacturer": "INEM",
          "application": "Ilshin Valve nuclear-power-plant diaphragm",
          "facts": [
            "Equipment qualification testing is stated.",
            "The catalogue claims a longer lifetime, 22-times radiation and an affordable price.",
            "The catalogue states use in a UAE nuclear power plant."
          ],
          "source": {
            "source": "INEM Company Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/h34/hce/9569553448990/INEM%20Catalogue%28English%29.pdf",
            "pdf_page": 10,
            "printed_page": "18-19"
          }
        },
        {
          "id": "inem-ss-valve-flex-test",
          "manufacturer": "INEM",
          "application": "S&S Valve diaphragm flex test",
          "facts": [
            "After 20,000 cycles no defect is reported.",
            "After 100,000 cycles small chips are reported without functional defect.",
            "The catalogue compares an existing-product result after 50,000 cycles with INEM having no defect after 100,000 cycles."
          ],
          "source": {
            "source": "INEM Company Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/h34/hce/9569553448990/INEM%20Catalogue%28English%29.pdf",
            "pdf_page": 10,
            "printed_page": "18-19"
          }
        }
      ],
      "evidence": [],
      "selection_inputs": [],
      "omissions": [
        "No dimensions, material, reinforcement, mounting detail, pressure, frequency, temperature, fluid or cycle-life values are published for this family."
      ],
      "compatible_pumps": [],
      "pump_row_ids": [],
      "notes": [
        "2026-11-20: đưa từ database/_incoming/rubber-diaphragm/inem-garlock-research.json (Codex nghiên cứu 2026-11-20); giá trị giữ nguyên chuỗi catalogue, chưa đối chiếu lại toàn bộ."
      ],
      "applications": [],
      "spec": {
        "publishedCharacteristics": [
          "pressure loadable on both sides",
          "same effective area on both sides",
          "average stroke",
          "low hysteresis",
          "no stick-slip effect",
          "design part for sealing function",
          "long working lifetime"
        ]
      },
      "image": "assets/rubber-diaphragm/inem-dished-diaphragms.webp",
      "sources": [
        {
          "title": "INEM Diaphragm Catalogue (English)",
          "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
          "page": 9,
          "notes": "trang in 06; manufacturer-issued brochure"
        },
        {
          "title": "KIDUCO — đại diện INEM tại Việt Nam",
          "url": "https://www.kiduco.com.vn/kien-dung-kiduco-dai-dien-thuong-hieu-inem-tai-viet-nam",
          "page": null,
          "notes": "KIDUCO commercial relationship"
        }
      ],
      "updated_at": "2026-11-20"
    },
    {
      "id": "inem-flat-diaphragms",
      "name": "INEM Flat Diaphragms",
      "brand": "INEM",
      "model": "Flat Diaphragms",
      "description": "Màng phẳng (flat diaphragm) — họ sản phẩm INEM.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "kind": "formed-diaphragm",
      "product_level": "manufacturer-named family",
      "tables": [],
      "conflicts": [],
      "capabilities": [
        {
          "facts": [
            "Diaphragm is described as a thin-film core part used in valves, pumps, flow meters and other devices.",
            "INEM states that diaphragm thickness and reinforced-fibre position are adjusted to the purpose of use.",
            "INEM states that it supplies standard and non-standard diaphragms through customer-specific design.",
            "Temperature, fluid and pressure are listed as external factors used to suggest a diaphragm."
          ],
          "scope": "manufacturer-wide design and selection capability; not a finished-family operating limit",
          "sources": [
            {
              "title": "INEM Diaphragm Catalogue (English)",
              "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
              "pdf_page": 5,
              "printed_page": "02"
            }
          ],
          "tables": []
        },
        {
          "facts": [
            "Rubber sheet and reinforced fabric are prepared before moulding and vulcanisation.",
            "Vulcanisation time, temperature and pressure are monitored and recorded for future reference.",
            "The finished diaphragm receives a final inspection and is described as traceable."
          ],
          "scope": "manufacturer-wide production process",
          "sources": [
            {
              "title": "INEM Diaphragm Catalogue (English)",
              "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
              "pdf_page": 6,
              "printed_page": "03"
            }
          ],
          "tables": []
        },
        {
          "facts": [
            "The brochure states an overall synthetic-rubber material temperature span from -60°C to +280°C.",
            "It states resistance to nearly all liquids and gases in use and references DVGW, KTW/WRC and BGA/FDA requirements.",
            "Fabric selection checkpoints are operating pressure, frequency (Hz) and temperature."
          ],
          "scope": "material portfolio and selection guidance; values must not be treated as operating limits for every formed diaphragm",
          "sources": [
            {
              "title": "INEM Diaphragm Catalogue (English)",
              "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
              "pdf_page": 10,
              "printed_page": "07"
            },
            {
              "title": "INEM Diaphragm Catalogue (English)",
              "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
              "pdf_page": 11,
              "printed_page": "08"
            }
          ],
          "tables": [
            {
              "id": "inem-elastomer-characteristics",
              "title": "Characteristics of the Elastomers",
              "columns": [
                "Material",
                "Code",
                "Compression Set Resistance",
                "Hardness (Shore A)",
                "Tensile strength(psi)",
                "Elongation",
                "Max Temperature",
                "Resilience",
                "usageMarker"
              ],
              "rows": [
                [
                  "Butyl",
                  "IIR",
                  "GOOD",
                  "30-100",
                  "2000+",
                  "300-800",
                  "120℃",
                  "EXCELLENT",
                  "generally used"
                ],
                [
                  "Chloropene",
                  "CR",
                  "FAIR-GOOD",
                  "40-95",
                  "2000-3000",
                  "650-850",
                  "121℃",
                  "EXCELLENT",
                  "generally used"
                ],
                [
                  "Styrene butadyene",
                  "SBR",
                  "GOOD",
                  "40-100",
                  "2000+",
                  "400-500",
                  "100℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Ethylene propylene",
                  "EPDM",
                  "FAIR",
                  "30-90",
                  "1500-3000",
                  "200-800",
                  "200℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Fluoro Carbon",
                  "FKM",
                  "GOOD-EXCEL.",
                  "50-95",
                  "1500-3000",
                  "100-450",
                  "280℃",
                  "FAIR",
                  "specially used"
                ],
                [
                  "Fluoro Silicone",
                  "FVMQ",
                  "FAIR-GOOD",
                  "35-80",
                  "350-850",
                  "100-500",
                  "235℃",
                  "GOOD",
                  "specially used"
                ],
                [
                  "Nitrile",
                  "NBR",
                  "GOOD",
                  "20-90",
                  "1000-3500",
                  "400-600",
                  "160℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Hydrogenated Nitrile",
                  "HNBR",
                  "EXCELLENT",
                  "30-95",
                  "1500-3500",
                  "90-550",
                  "180℃",
                  "GOOD",
                  "specially used"
                ],
                [
                  "Epichlorohydrine ethylene oxide",
                  "ECO",
                  "FAIR-GOOD",
                  "30-95",
                  "1500-2000",
                  "300-400",
                  "140℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Silicone",
                  "VMQ",
                  "GOOD-EXCEL.",
                  "25-90",
                  "600-1500",
                  "90-900",
                  "240℃",
                  "POOR-EXCEL.",
                  "specially used"
                ],
                [
                  "Natural rubber",
                  "NR",
                  "GOOD",
                  "30-100",
                  "4000+",
                  "300-500",
                  "110℃",
                  "EXCELLENT",
                  "generally used"
                ],
                [
                  "Urethane",
                  "AU/EU",
                  "FAIR",
                  "60-100 / 45-75 (Durometer D)",
                  "3000-9000",
                  "270-800",
                  "82℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Acrylate rubber",
                  "ACM",
                  "POOR",
                  "40-90",
                  "500-2500",
                  "100-450",
                  "177℃",
                  "FAIR",
                  "generally used"
                ],
                [
                  "Ethylene acrylate",
                  "AEM",
                  "GOOD",
                  "35-95",
                  "500-3000",
                  "200-850",
                  "150℃",
                  "GOOD",
                  "generally used"
                ]
              ],
              "note": [],
              "notes": [],
              "source": {
                "title": "INEM Diaphragm Catalogue (English)",
                "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
                "pdf_page": 10,
                "printed_page": "07"
              }
            },
            {
              "id": "inem-fabric-characteristics",
              "title": "Fabric Characteristics",
              "columns": [
                "Fabric",
                "Tensile Strength",
                "Maximum Temperature",
                "Fabric Gauge (mm)",
                "General Physical Properties"
              ],
              "rows": [
                [
                  "Cotton",
                  "Fair",
                  "170℃",
                  "0.3~1.1",
                  "Weak acids resistance, excellent organic solvents resistance"
                ],
                [
                  "Polyester",
                  "Fair",
                  "170℃",
                  "0.3~1.0",
                  "Light weight, general purpose, high stability"
                ],
                [
                  "Polyamide(Nylon)",
                  "Excellent",
                  "200℃",
                  "0.2~0.7",
                  "High strength, high temperature, good abrasion resistance"
                ],
                [
                  "Polyaramid(NOMEX)",
                  "Excellent",
                  "260℃",
                  "0.3~0.8",
                  "High temperature, mildew resistance"
                ],
                [
                  "Polyaramid(KEVLAR)",
                  "Excellent",
                  "400℃",
                  "0.3~1.1",
                  "Extreme temperature, extreme strength"
                ],
                [
                  "Nitrile coated polyester",
                  "Fair",
                  "120℃",
                  "0.3~1.0",
                  "Good formability"
                ],
                [
                  "Nitrile coated Nylon",
                  "Good",
                  "120℃",
                  "0.2~0.7",
                  "High strength, good formability"
                ],
                [
                  "FKM coated polyester",
                  "Fair",
                  "150℃",
                  "0.3~1.0",
                  "Good chemical resistance"
                ],
                [
                  "EPDM coated Polyester",
                  "Fair",
                  "150℃",
                  "0.3~1.0",
                  "General purpose, high stability"
                ],
                [
                  "EPDM coated Nylon",
                  "Good",
                  "120℃",
                  "0.2~0.7",
                  "Special purpose, high strength, high stability"
                ]
              ],
              "note": [],
              "notes": [],
              "source": {
                "title": "INEM Diaphragm Catalogue (English)",
                "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
                "pdf_page": 11,
                "printed_page": "08"
              }
            }
          ]
        }
      ],
      "manufacturer_evidence": [
        {
          "id": "inem-overview-application-labels",
          "manufacturer": "INEM",
          "applicationLabels": [
            "Compressor",
            "Flat Diaphragm",
            "For wheel disc",
            "Thread pin(screw) Diaphragm",
            "Brake Cylinder Unit",
            "For axle disc"
          ],
          "treatment": "Page-level labels only; not automatically assigned to every INEM product family.",
          "source": {
            "source": "INEM Diaphragm Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
            "pdf_page": 5,
            "printed_page": "02"
          }
        },
        {
          "id": "inem-turbine-diaphragm-reverse-engineering",
          "manufacturer": "INEM",
          "application": "Nuclear power plant turbine part",
          "facts": [
            "Reverse engineering of a diaphragm through a real-scale method.",
            "Model design and product production are shown for approximately three specimens.",
            "The spread includes designed-diaphragm images."
          ],
          "source": {
            "source": "INEM Company Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/h34/hce/9569553448990/INEM%20Catalogue%28English%29.pdf",
            "pdf_page": 10,
            "printed_page": "18-19"
          }
        },
        {
          "id": "inem-ilshin-valve-nuclear-diaphragm",
          "manufacturer": "INEM",
          "application": "Ilshin Valve nuclear-power-plant diaphragm",
          "facts": [
            "Equipment qualification testing is stated.",
            "The catalogue claims a longer lifetime, 22-times radiation and an affordable price.",
            "The catalogue states use in a UAE nuclear power plant."
          ],
          "source": {
            "source": "INEM Company Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/h34/hce/9569553448990/INEM%20Catalogue%28English%29.pdf",
            "pdf_page": 10,
            "printed_page": "18-19"
          }
        },
        {
          "id": "inem-ss-valve-flex-test",
          "manufacturer": "INEM",
          "application": "S&S Valve diaphragm flex test",
          "facts": [
            "After 20,000 cycles no defect is reported.",
            "After 100,000 cycles small chips are reported without functional defect.",
            "The catalogue compares an existing-product result after 50,000 cycles with INEM having no defect after 100,000 cycles."
          ],
          "source": {
            "source": "INEM Company Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/h34/hce/9569553448990/INEM%20Catalogue%28English%29.pdf",
            "pdf_page": 10,
            "printed_page": "18-19"
          }
        }
      ],
      "evidence": [],
      "selection_inputs": [],
      "omissions": [
        "No dimensions, material, reinforcement, mounting detail, pressure, frequency, temperature, fluid or cycle-life values are published for this family."
      ],
      "compatible_pumps": [],
      "pump_row_ids": [],
      "notes": [
        "2026-11-20: đưa từ database/_incoming/rubber-diaphragm/inem-garlock-research.json (Codex nghiên cứu 2026-11-20); giá trị giữ nguyên chuỗi catalogue, chưa đối chiếu lại toàn bộ."
      ],
      "applications": [],
      "spec": {
        "publishedCharacteristics": [
          "pressure loadable on both sides",
          "same effective area on both sides",
          "limited stroke as defined",
          "no stick-slip effect",
          "low hysteresis"
        ]
      },
      "image": "assets/rubber-diaphragm/inem-flat-diaphragms.webp",
      "sources": [
        {
          "title": "INEM Diaphragm Catalogue (English)",
          "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
          "page": 9,
          "notes": "trang in 06; manufacturer-issued brochure"
        },
        {
          "title": "KIDUCO — đại diện INEM tại Việt Nam",
          "url": "https://www.kiduco.com.vn/kien-dung-kiduco-dai-dien-thuong-hieu-inem-tai-viet-nam",
          "page": null,
          "notes": "KIDUCO commercial relationship"
        }
      ],
      "updated_at": "2026-11-20"
    },
    {
      "id": "inem-convoluted-diaphragms",
      "name": "INEM Convoluted Diaphragms",
      "brand": "INEM",
      "model": "Convoluted Diaphragms",
      "description": "Màng gợn sóng (convoluted diaphragm) — họ sản phẩm INEM.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "kind": "formed-diaphragm",
      "product_level": "manufacturer-named family",
      "tables": [],
      "conflicts": [],
      "capabilities": [
        {
          "facts": [
            "Diaphragm is described as a thin-film core part used in valves, pumps, flow meters and other devices.",
            "INEM states that diaphragm thickness and reinforced-fibre position are adjusted to the purpose of use.",
            "INEM states that it supplies standard and non-standard diaphragms through customer-specific design.",
            "Temperature, fluid and pressure are listed as external factors used to suggest a diaphragm."
          ],
          "scope": "manufacturer-wide design and selection capability; not a finished-family operating limit",
          "sources": [
            {
              "title": "INEM Diaphragm Catalogue (English)",
              "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
              "pdf_page": 5,
              "printed_page": "02"
            }
          ],
          "tables": []
        },
        {
          "facts": [
            "Rubber sheet and reinforced fabric are prepared before moulding and vulcanisation.",
            "Vulcanisation time, temperature and pressure are monitored and recorded for future reference.",
            "The finished diaphragm receives a final inspection and is described as traceable."
          ],
          "scope": "manufacturer-wide production process",
          "sources": [
            {
              "title": "INEM Diaphragm Catalogue (English)",
              "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
              "pdf_page": 6,
              "printed_page": "03"
            }
          ],
          "tables": []
        },
        {
          "facts": [
            "The brochure states an overall synthetic-rubber material temperature span from -60°C to +280°C.",
            "It states resistance to nearly all liquids and gases in use and references DVGW, KTW/WRC and BGA/FDA requirements.",
            "Fabric selection checkpoints are operating pressure, frequency (Hz) and temperature."
          ],
          "scope": "material portfolio and selection guidance; values must not be treated as operating limits for every formed diaphragm",
          "sources": [
            {
              "title": "INEM Diaphragm Catalogue (English)",
              "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
              "pdf_page": 10,
              "printed_page": "07"
            },
            {
              "title": "INEM Diaphragm Catalogue (English)",
              "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
              "pdf_page": 11,
              "printed_page": "08"
            }
          ],
          "tables": [
            {
              "id": "inem-elastomer-characteristics",
              "title": "Characteristics of the Elastomers",
              "columns": [
                "Material",
                "Code",
                "Compression Set Resistance",
                "Hardness (Shore A)",
                "Tensile strength(psi)",
                "Elongation",
                "Max Temperature",
                "Resilience",
                "usageMarker"
              ],
              "rows": [
                [
                  "Butyl",
                  "IIR",
                  "GOOD",
                  "30-100",
                  "2000+",
                  "300-800",
                  "120℃",
                  "EXCELLENT",
                  "generally used"
                ],
                [
                  "Chloropene",
                  "CR",
                  "FAIR-GOOD",
                  "40-95",
                  "2000-3000",
                  "650-850",
                  "121℃",
                  "EXCELLENT",
                  "generally used"
                ],
                [
                  "Styrene butadyene",
                  "SBR",
                  "GOOD",
                  "40-100",
                  "2000+",
                  "400-500",
                  "100℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Ethylene propylene",
                  "EPDM",
                  "FAIR",
                  "30-90",
                  "1500-3000",
                  "200-800",
                  "200℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Fluoro Carbon",
                  "FKM",
                  "GOOD-EXCEL.",
                  "50-95",
                  "1500-3000",
                  "100-450",
                  "280℃",
                  "FAIR",
                  "specially used"
                ],
                [
                  "Fluoro Silicone",
                  "FVMQ",
                  "FAIR-GOOD",
                  "35-80",
                  "350-850",
                  "100-500",
                  "235℃",
                  "GOOD",
                  "specially used"
                ],
                [
                  "Nitrile",
                  "NBR",
                  "GOOD",
                  "20-90",
                  "1000-3500",
                  "400-600",
                  "160℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Hydrogenated Nitrile",
                  "HNBR",
                  "EXCELLENT",
                  "30-95",
                  "1500-3500",
                  "90-550",
                  "180℃",
                  "GOOD",
                  "specially used"
                ],
                [
                  "Epichlorohydrine ethylene oxide",
                  "ECO",
                  "FAIR-GOOD",
                  "30-95",
                  "1500-2000",
                  "300-400",
                  "140℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Silicone",
                  "VMQ",
                  "GOOD-EXCEL.",
                  "25-90",
                  "600-1500",
                  "90-900",
                  "240℃",
                  "POOR-EXCEL.",
                  "specially used"
                ],
                [
                  "Natural rubber",
                  "NR",
                  "GOOD",
                  "30-100",
                  "4000+",
                  "300-500",
                  "110℃",
                  "EXCELLENT",
                  "generally used"
                ],
                [
                  "Urethane",
                  "AU/EU",
                  "FAIR",
                  "60-100 / 45-75 (Durometer D)",
                  "3000-9000",
                  "270-800",
                  "82℃",
                  "GOOD",
                  "generally used"
                ],
                [
                  "Acrylate rubber",
                  "ACM",
                  "POOR",
                  "40-90",
                  "500-2500",
                  "100-450",
                  "177℃",
                  "FAIR",
                  "generally used"
                ],
                [
                  "Ethylene acrylate",
                  "AEM",
                  "GOOD",
                  "35-95",
                  "500-3000",
                  "200-850",
                  "150℃",
                  "GOOD",
                  "generally used"
                ]
              ],
              "note": [],
              "notes": [],
              "source": {
                "title": "INEM Diaphragm Catalogue (English)",
                "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
                "pdf_page": 10,
                "printed_page": "07"
              }
            },
            {
              "id": "inem-fabric-characteristics",
              "title": "Fabric Characteristics",
              "columns": [
                "Fabric",
                "Tensile Strength",
                "Maximum Temperature",
                "Fabric Gauge (mm)",
                "General Physical Properties"
              ],
              "rows": [
                [
                  "Cotton",
                  "Fair",
                  "170℃",
                  "0.3~1.1",
                  "Weak acids resistance, excellent organic solvents resistance"
                ],
                [
                  "Polyester",
                  "Fair",
                  "170℃",
                  "0.3~1.0",
                  "Light weight, general purpose, high stability"
                ],
                [
                  "Polyamide(Nylon)",
                  "Excellent",
                  "200℃",
                  "0.2~0.7",
                  "High strength, high temperature, good abrasion resistance"
                ],
                [
                  "Polyaramid(NOMEX)",
                  "Excellent",
                  "260℃",
                  "0.3~0.8",
                  "High temperature, mildew resistance"
                ],
                [
                  "Polyaramid(KEVLAR)",
                  "Excellent",
                  "400℃",
                  "0.3~1.1",
                  "Extreme temperature, extreme strength"
                ],
                [
                  "Nitrile coated polyester",
                  "Fair",
                  "120℃",
                  "0.3~1.0",
                  "Good formability"
                ],
                [
                  "Nitrile coated Nylon",
                  "Good",
                  "120℃",
                  "0.2~0.7",
                  "High strength, good formability"
                ],
                [
                  "FKM coated polyester",
                  "Fair",
                  "150℃",
                  "0.3~1.0",
                  "Good chemical resistance"
                ],
                [
                  "EPDM coated Polyester",
                  "Fair",
                  "150℃",
                  "0.3~1.0",
                  "General purpose, high stability"
                ],
                [
                  "EPDM coated Nylon",
                  "Good",
                  "120℃",
                  "0.2~0.7",
                  "Special purpose, high strength, high stability"
                ]
              ],
              "note": [],
              "notes": [],
              "source": {
                "title": "INEM Diaphragm Catalogue (English)",
                "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
                "pdf_page": 11,
                "printed_page": "08"
              }
            }
          ]
        }
      ],
      "manufacturer_evidence": [
        {
          "id": "inem-overview-application-labels",
          "manufacturer": "INEM",
          "applicationLabels": [
            "Compressor",
            "Flat Diaphragm",
            "For wheel disc",
            "Thread pin(screw) Diaphragm",
            "Brake Cylinder Unit",
            "For axle disc"
          ],
          "treatment": "Page-level labels only; not automatically assigned to every INEM product family.",
          "source": {
            "source": "INEM Diaphragm Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
            "pdf_page": 5,
            "printed_page": "02"
          }
        },
        {
          "id": "inem-turbine-diaphragm-reverse-engineering",
          "manufacturer": "INEM",
          "application": "Nuclear power plant turbine part",
          "facts": [
            "Reverse engineering of a diaphragm through a real-scale method.",
            "Model design and product production are shown for approximately three specimens.",
            "The spread includes designed-diaphragm images."
          ],
          "source": {
            "source": "INEM Company Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/h34/hce/9569553448990/INEM%20Catalogue%28English%29.pdf",
            "pdf_page": 10,
            "printed_page": "18-19"
          }
        },
        {
          "id": "inem-ilshin-valve-nuclear-diaphragm",
          "manufacturer": "INEM",
          "application": "Ilshin Valve nuclear-power-plant diaphragm",
          "facts": [
            "Equipment qualification testing is stated.",
            "The catalogue claims a longer lifetime, 22-times radiation and an affordable price.",
            "The catalogue states use in a UAE nuclear power plant."
          ],
          "source": {
            "source": "INEM Company Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/h34/hce/9569553448990/INEM%20Catalogue%28English%29.pdf",
            "pdf_page": 10,
            "printed_page": "18-19"
          }
        },
        {
          "id": "inem-ss-valve-flex-test",
          "manufacturer": "INEM",
          "application": "S&S Valve diaphragm flex test",
          "facts": [
            "After 20,000 cycles no defect is reported.",
            "After 100,000 cycles small chips are reported without functional defect.",
            "The catalogue compares an existing-product result after 50,000 cycles with INEM having no defect after 100,000 cycles."
          ],
          "source": {
            "source": "INEM Company Catalogue (English)",
            "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/h34/hce/9569553448990/INEM%20Catalogue%28English%29.pdf",
            "pdf_page": 10,
            "printed_page": "18-19"
          }
        }
      ],
      "evidence": [],
      "selection_inputs": [],
      "omissions": [
        "No dimensions, material, reinforcement, mounting detail, pressure, frequency, temperature, fluid or cycle-life values are published for this family."
      ],
      "compatible_pumps": [],
      "pump_row_ids": [],
      "notes": [
        "2026-11-20: đưa từ database/_incoming/rubber-diaphragm/inem-garlock-research.json (Codex nghiên cứu 2026-11-20); giá trị giữ nguyên chuỗi catalogue, chưa đối chiếu lại toàn bộ."
      ],
      "applications": [],
      "spec": {
        "publishedCharacteristics": [
          "pressure loadable in loop direction",
          "small effective surface change",
          "average stroke",
          "low hysteresis",
          "no stick-slip effect",
          "design part for sealing function",
          "very long working lifetime"
        ]
      },
      "image": "assets/rubber-diaphragm/inem-convoluted-diaphragms.webp",
      "sources": [
        {
          "title": "INEM Diaphragm Catalogue (English)",
          "url": "https://prokcssmedia.blob.core.windows.net/sys-master-images/hf1/hd4/9569553252382/INEM%20Diaphragm%20Catalogue%28English%29.pdf",
          "page": 9,
          "notes": "trang in 06; manufacturer-issued brochure"
        },
        {
          "title": "KIDUCO — đại diện INEM tại Việt Nam",
          "url": "https://www.kiduco.com.vn/kien-dung-kiduco-dai-dien-thuong-hieu-inem-tai-viet-nam",
          "page": null,
          "notes": "KIDUCO commercial relationship"
        }
      ],
      "updated_at": "2026-11-20"
    },
    {
      "id": "garlock-style-7992",
      "name": "Garlock Style 7992",
      "brand": "Garlock",
      "model": "Style 7992",
      "description": "Tấm vật liệu làm màng Garlock Style 7992.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "kind": "sheet-material",
      "product_level": "diaphragm sheet material line",
      "tables": [
        {
          "id": "garlock-style-7992-published-skus",
          "title": "Style 7992 variants in current Garlock diaphragm-sheet listing",
          "columns": [
            "Item Number",
            "Nominal Thickness",
            "Width",
            "Length"
          ],
          "rows": [
            [
              "51180-8330",
              "0.063 in",
              "40.000 in",
              "20 yards"
            ],
            [
              "51180-8338",
              "0.094 in",
              "40.000 in",
              "20 yards"
            ],
            [
              "51180-8346",
              "0.125 in",
              "40.000 in",
              "20 yards"
            ],
            [
              "51180-8361",
              "0.188 in",
              "40.000 in",
              "10 yards"
            ],
            [
              "51180-8377",
              "0.250 in",
              "40.000 in",
              "10 yards"
            ]
          ],
          "note": [
            "current manufacturer commerce variants; not formed-diaphragm dimensions"
          ],
          "notes": [],
          "source": {
            "title": "Garlock Diaphragm Sheet Material product listing",
            "url": "https://www.garlock.com/catalog/products/diaphragms-for-pumps-and-valves/diaphragm-sheet-material",
            "pdf_page": null,
            "printed_page": null
          }
        },
        {
          "id": "garlock-style-7992-specification-properties",
          "title": "Garlock 7992 specification-sheet properties",
          "columns": [
            "Section or method",
            "Property",
            "Value"
          ],
          "rows": [
            [
              "Material",
              "Color",
              "Black"
            ],
            [
              "Material",
              "Composition",
              "Neoprene diaphragm with 22oz. hose duck fabric insert"
            ],
            [
              "Material",
              "Durometer, Shore A",
              "50 ±5"
            ],
            [
              "Material",
              "Temperature, °F (°C)",
              "+250 (+121)"
            ],
            [
              "Material",
              "Pressure, Maximum, psig (bar)",
              "N/A"
            ],
            [
              "Finish Available",
              "Thru 1/8 inch",
              "Smooth"
            ],
            [
              "Finish Available",
              "Over 1/8 inch",
              "Smooth"
            ],
            [
              "Number of Plies",
              "1/16, 3/32, 1/8 inch",
              "1"
            ],
            [
              "Number of Plies",
              "3/16 inch",
              "2"
            ],
            [
              "Number of Plies",
              "1/4 inch",
              "3"
            ],
            [
              "Thread Count per inch",
              "Warp",
              "20 ±1"
            ],
            [
              "Thread Count per inch",
              "Fill",
              "20 ±1"
            ],
            [
              "Thread Count per inch",
              "Yarns (ply)",
              "4"
            ],
            [
              "ASTM D412",
              "Elastomer Tensile Strength, psi (N/mm2)",
              "1500 (10.4)"
            ],
            [
              "ASTM D412",
              "Insert Tensile Strength, warp and fill, psi (N/mm2)",
              "150 (1.04)"
            ],
            [
              "ASTM D412",
              "Elastomer Ultimate Elongation, %",
              "375"
            ],
            [
              "ASTM D751",
              "Burst test across 2 inch (50mm) dia. opening; 1/8 inch - 1 ply, psi (bar)",
              "290 (20)"
            ],
            [
              "ASTM F586",
              "m factor",
              "1.25"
            ],
            [
              "ASTM F586",
              "y factor, psi (N/mm2)",
              "400 (2.8)"
            ],
            [
              "ASTM D2000",
              "Line Call Out",
              "2BC520A14B14E014E034F17(3)"
            ]
          ],
          "note": [
            "sheet-material typical properties; not finished diaphragm operating limits"
          ],
          "notes": [
            "General guide; not the sole means of selecting or rejecting the material.",
            "Values do not constitute specification limits.",
            "Consult Garlock Applications Engineering when approaching maximum or minimum ratings.",
            "ASTM D2000 line callout is for rubber compound only, not fabric."
          ],
          "source": {
            "title": "Garlock 7992 Specification Sheet (January 2016)",
            "url": "https://legacy.garlock.com/sites/default/files/documents/en/GarlockDPM7992SpecSheetJan2016%20EN.pdf",
            "pdf_page": 1,
            "printed_page": null
          }
        }
      ],
      "conflicts": [],
      "capabilities": [],
      "manufacturer_evidence": [],
      "evidence": [],
      "selection_inputs": [],
      "omissions": [
        "No formed-diaphragm dimensions, stroke, pump model compatibility, finished-part pressure rating or cycle-life value is published on the reviewed current page.",
        "The current listing temperature range is retained as sheet-material data and is not promoted to a universal finished-diaphragm limit."
      ],
      "compatible_pumps": [],
      "pump_row_ids": [],
      "notes": [
        "2026-11-20: đưa từ database/_incoming/rubber-diaphragm/inem-garlock-research.json (Codex nghiên cứu 2026-11-20); giá trị giữ nguyên chuỗi catalogue, chưa đối chiếu lại toàn bộ."
      ],
      "applications": [
        "pumps",
        "valves",
        "pressure regulators",
        "flow regulating equipment",
        "pneumatic devices"
      ],
      "spec": {
        "construction": "Premium-grade Neoprene (CR) reinforced with 22 oz duck insert; fabric finish.",
        "hardness": {
          "value": "50 ±5",
          "unit": "durometer Shore A",
          "dataScope": "sheet material"
        },
        "temperatureRange": {
          "value": "32°F - 250°F / 0°C - 121°C",
          "dataScope": "current sheet-material commerce listing, not a formed-diaphragm operating envelope"
        },
        "publishedThicknessRange": {
          "value": "0.0625 to 0.250 inch",
          "dataScope": "sheet material"
        },
        "forms": [
          "rolls",
          "flat discs",
          "molded diaphragms"
        ],
        "mediaUse": [
          "Petroleum based oils",
          "Wastewater",
          "Air"
        ]
      },
      "image": "assets/rubber-diaphragm/garlock-diaphragm-sheet.webp",
      "sources": [
        {
          "title": "Garlock Style 7992 product page",
          "url": "https://www.garlock.com/catalog/products/gaskets/gasket-sheet-material/premium-rubber/51180-8377",
          "page": null,
          "notes": "Overview / Features and Benefits / Typical Applications; manufacturer product page"
        },
        {
          "title": "Garlock Diaphragm Sheet Material product listing",
          "url": "https://www.garlock.com/catalog/products/diaphragms-for-pumps-and-valves/diaphragm-sheet-material",
          "page": null,
          "notes": "Style 7992 listing; manufacturer product listing"
        },
        {
          "title": "Garlock 7992 Specification Sheet (January 2016)",
          "url": "https://legacy.garlock.com/sites/default/files/documents/en/GarlockDPM7992SpecSheetJan2016%20EN.pdf",
          "page": 1,
          "notes": "Material Properties / Physical Properties; manufacturer specification sheet"
        },
        {
          "title": "KIDUCO — Garlock Style 7992",
          "url": "https://www.kiduco.com.vn/mang-bom-garlock-style-7992-neoprene-diaphragm",
          "page": null,
          "notes": "Trang thương mại KIDUCO; không dùng làm nguồn thông số."
        },
        {
          "title": "KIDUCO — đại diện Garlock tại Việt Nam",
          "url": "https://www.kiduco.com.vn/kiduco-kien-dung-thuong-hieu-dai-dien-garlock-tai-viet-nam",
          "page": null,
          "notes": "KIDUCO commercial relationship"
        }
      ],
      "updated_at": "2026-11-20"
    },
    {
      "id": "garlock-style-8798",
      "name": "Garlock Style 8798",
      "brand": "Garlock",
      "model": "Style 8798",
      "description": "Tấm vật liệu làm màng Garlock Style 8798.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "kind": "sheet-material",
      "product_level": "diaphragm sheet material line",
      "tables": [
        {
          "id": "garlock-style-8798-published-skus",
          "title": "Style 8798 variants in current Garlock diaphragm-sheet listing",
          "columns": [
            "Item Number",
            "Nominal Thickness",
            "Width",
            "Length"
          ],
          "rows": [
            [
              "51119-8830",
              "0.063 in",
              "48.000 in",
              null
            ],
            [
              "51119-8838",
              "0.094 in",
              "48 in",
              "20 yards"
            ],
            [
              "51119-8846",
              "0.125 in",
              "48.000 in",
              null
            ],
            [
              "51119-8861",
              "0.188 in",
              "48.000 in",
              null
            ],
            [
              "51119-8877",
              "0.250 in",
              "48.000 in",
              null
            ],
            [
              "51773-8346",
              "0.125 in",
              "48.000 in",
              "20 yards"
            ]
          ],
          "note": [
            "current manufacturer collection and individual product-page rows; distinct current item codes are preserved even when nominal dimensions overlap"
          ],
          "notes": [
            "The current manufacturer collection lists item 51119-8838 at 0.094 inch by 48.000 inch and item 51773-8346 at 0.125 inch by 48.000 inch, 20 yards.",
            "Item 51773-8346 is retained separately from 51119-8846 because Garlock publishes both identifiers.",
            "Lengths remain null where the reviewed official listing did not explicitly expose a continuous-length value."
          ],
          "source": {
            "title": "Garlock Diaphragm Sheet Material product listing",
            "url": "https://www.garlock.com/catalog/products/diaphragms-for-pumps-and-valves/diaphragm-sheet-material",
            "pdf_page": null,
            "printed_page": null
          }
        },
        {
          "id": "garlock-style-8798-specification-properties",
          "title": "Garlock 8798 specification-sheet properties",
          "columns": [
            "Section or method",
            "Property",
            "Value"
          ],
          "rows": [
            [
              "Material",
              "Color",
              "Black"
            ],
            [
              "Material",
              "Composition",
              "Neoprene diaphragm reinforced with 13 oz. nylon fabric insert"
            ],
            [
              "Material",
              "Durometer, Shore A",
              "70 ±5"
            ],
            [
              "Material",
              "Temperature, Maximum °F (°C)",
              "+250 (+120)"
            ],
            [
              "Material",
              "Pressure, Maximum, psig (bar)",
              "N/A"
            ],
            [
              "Material",
              "P x T (max.), psig x °F (bar x °C)",
              "30,000 (900)"
            ],
            [
              "Finish Available",
              "Thru 1/8 inch",
              "Satin"
            ],
            [
              "Finish Available",
              "Over 1/8 inch",
              "Smooth"
            ],
            [
              "Number of Plies",
              "1/16, 3/32, 1/8 inch",
              "1"
            ],
            [
              "Number of Plies",
              "3/16 inch",
              "2"
            ],
            [
              "Number of Plies",
              "1/4 inch",
              "3"
            ],
            [
              "ASTM D751",
              "Burst test across 2 inch (50mm) dia. opening; 1/8 inch - 1 ply, psi (bar)",
              "1000 (70)"
            ],
            [
              "ASTM D751",
              "Burst test across 2 inch (50mm) dia. opening; 1/16 inch - 1 ply, psi (bar)",
              "800 (55)"
            ],
            [
              "ASTM F586",
              "m factor",
              "1.25"
            ],
            [
              "ASTM F586",
              "y factor, psi (N/mm2)",
              "400 (2.8)"
            ],
            [
              "ASTM D2000",
              "Line Call Out",
              "3BC715A14E014E034(3)"
            ]
          ],
          "note": [
            "sheet-material typical properties; not finished diaphragm operating limits"
          ],
          "notes": [
            "General guide; not the sole means of selecting or rejecting the material.",
            "Values do not constitute specification limits.",
            "Consult Garlock Applications Engineering when approaching maximum or minimum ratings.",
            "ASTM D2000 line callout is for rubber compound only, not fabric."
          ],
          "source": {
            "title": "Garlock 8798 Specification Sheet (January 2016)",
            "url": "https://legacy.garlock.com/sites/default/files/documents/en/GarlockDPM8798SpecSheetJan2016%20EN.pdf",
            "pdf_page": 1,
            "printed_page": null
          }
        }
      ],
      "conflicts": [
        {
          "subject": "Style 8798 Celsius maximum",
          "a": {
            "claim": "+250°F (+120°C)",
            "src": {
              "title": "Garlock 8798 Specification Sheet (January 2016)",
              "url": "https://legacy.garlock.com/sites/default/files/documents/en/GarlockDPM8798SpecSheetJan2016%20EN.pdf",
              "pdf_page": 1,
              "printed_page": null
            }
          },
          "b": {
            "claim": "32°F - 250°F / 0°C - 121°C",
            "src": {
              "title": "Garlock Style 8798 product page",
              "url": "https://www.garlock.com/catalog/products/gaskets/gasket-sheet-material/premium-rubber/51119-8846",
              "pdf_page": null,
              "printed_page": null
            }
          },
          "treatment": "Preserve both published conversions; do not silently normalize the one-degree rounding difference."
        }
      ],
      "capabilities": [],
      "manufacturer_evidence": [],
      "evidence": [],
      "selection_inputs": [],
      "omissions": [
        "No formed-diaphragm dimensions, stroke, pump-model compatibility or finished-part cycle-life value is published on the reviewed sheet-material pages.",
        "Lengths remain unconfirmed for variants whose reviewed official listing does not print a continuous-length value."
      ],
      "compatible_pumps": [],
      "pump_row_ids": [],
      "notes": [
        "2026-11-20: đưa từ database/_incoming/rubber-diaphragm/inem-garlock-research.json (Codex nghiên cứu 2026-11-20); giá trị giữ nguyên chuỗi catalogue, chưa đối chiếu lại toàn bộ."
      ],
      "applications": [
        "pumps",
        "valves",
        "pressure regulators",
        "flow regulating equipment",
        "pneumatic devices"
      ],
      "spec": {
        "construction": "Premium-grade Neoprene (CR) reinforced with 13 oz nylon insert; fabric finish.",
        "hardness": {
          "value": "70 ±5",
          "unit": "durometer Shore A",
          "dataScope": "sheet material"
        },
        "temperatureRange": {
          "value": "32°F - 250°F / 0°C - 121°C",
          "dataScope": "current sheet-material commerce listing, not a formed-diaphragm operating envelope"
        },
        "publishedThicknessRange": {
          "value": "0.0625 to 0.250 inch",
          "dataScope": "sheet material"
        },
        "forms": [
          "rolls",
          "flat discs",
          "molded diaphragms"
        ],
        "compliances": [
          "REACH Compliant",
          "RoHS Compliant"
        ],
        "mediaUse": [
          "Petroleum based oils",
          "Wastewater",
          "Air"
        ]
      },
      "image": "assets/rubber-diaphragm/garlock-diaphragm-sheet.webp",
      "sources": [
        {
          "title": "Garlock Style 8798 product page",
          "url": "https://www.garlock.com/catalog/products/gaskets/gasket-sheet-material/premium-rubber/51119-8846",
          "page": null,
          "notes": "Overview / Features and Benefits / Typical Applications; manufacturer product page"
        },
        {
          "title": "Garlock Diaphragm Sheet Material product listing",
          "url": "https://www.garlock.com/catalog/products/diaphragms-for-pumps-and-valves/diaphragm-sheet-material",
          "page": null,
          "notes": "Style 8798 listing; manufacturer product listing"
        },
        {
          "title": "Garlock 8798 Specification Sheet (January 2016)",
          "url": "https://legacy.garlock.com/sites/default/files/documents/en/GarlockDPM8798SpecSheetJan2016%20EN.pdf",
          "page": 1,
          "notes": "Material Properties / Physical Properties; manufacturer specification sheet"
        },
        {
          "title": "Garlock Style 8798 item 51119-8838 product page",
          "url": "https://www.garlock.com/catalog/products/gaskets/gasket-sheet-material/premium-rubber/51119-8838",
          "page": null,
          "notes": "Item dimensions; manufacturer product page"
        },
        {
          "title": "Garlock Style 8798 item 51773-8346 product page",
          "url": "https://www.garlock.com/catalog/products/gaskets/gasket-sheet-material/all-gasket-sheet-material/51773-8346",
          "page": null,
          "notes": "Item dimensions and continuous length; manufacturer product page"
        },
        {
          "title": "KIDUCO — Garlock Style 8798",
          "url": "https://www.kiduco.com.vn/mang-bom-garlock-style-8798-neoprene-diaphragm",
          "page": null,
          "notes": "Trang thương mại KIDUCO; không dùng làm nguồn thông số."
        },
        {
          "title": "KIDUCO — đại diện Garlock tại Việt Nam",
          "url": "https://www.kiduco.com.vn/kiduco-kien-dung-thuong-hieu-dai-dien-garlock-tai-viet-nam",
          "page": null,
          "notes": "KIDUCO commercial relationship"
        }
      ],
      "updated_at": "2026-11-20"
    },
    {
      "id": "garlock-gylon-style-3522",
      "name": "Garlock GYLON Style 3522",
      "brand": "Garlock",
      "model": "GYLON Style 3522",
      "description": "Vật liệu PTFE GYLON® Style 3522 cho màng và màng định hình theo yêu cầu.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "kind": "ptfe-material",
      "product_level": "PTFE diaphragm material and custom formed diaphragm line",
      "tables": [
        {
          "id": "garlock-gylon-3522-typical-physical-properties",
          "title": "GYLON Style 3522 typical physical properties",
          "columns": [
            "Method",
            "Property",
            "Value"
          ],
          "rows": [
            [
              "ASTM F36",
              "Compressibility, average, %",
              "20-25"
            ],
            [
              "ASTM F36",
              "Recovery, %",
              "45-50"
            ],
            [
              "ASTM F38",
              "Creep Relaxation, %",
              "35"
            ],
            [
              "ASTM D1708",
              "Tensile, Across Grain, psi (N/mm2)",
              "4500 (31)"
            ],
            [
              "ASTM D792",
              "Specific Gravity",
              "2.14"
            ],
            [
              "ASTM D1708",
              "Ultimate Elongation, %",
              "320"
            ],
            [
              "ASTM D1434V",
              "Gas Permeability (Nitrogen), cc/M2/24 hrs",
              "10,000"
            ],
            [
              "Garlock Method(3)",
              "Gas Permeability (Helium), Atm.cc/sec",
              "5 x 10-7"
            ],
            [
              "ASTM D2176(4)",
              "MIT Flex Endurance, million cycles",
              "17.6"
            ],
            [
              "Garlock Method",
              "Stretch Void Index (SVI), %",
              "<0.7"
            ]
          ],
          "note": [
            "sheet-material test data; not finished diaphragm operating limits"
          ],
          "notes": [
            "Helium permeability result is based on 1/16 inch sheet at room temperature under 1 bar differential pressure.",
            "MIT flex endurance is based on 0.020 inch sheet.",
            "Values are typical and do not constitute specification limits."
          ],
          "source": {
            "title": "Garlock GYLON Style 3522 Specification Sheet (April 2020)",
            "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock%20GYLON%C2%AE%20Style%203522%20Spec%20Sheet%20-%20April%202020.pdf",
            "pdf_page": 1,
            "printed_page": null
          }
        }
      ],
      "conflicts": [
        {
          "subject": "GYLON Style 3522 temperature and pressure",
          "a": {
            "claim": "General material maximum +500°F (+260°C) and 800 psig (55 bar), based on ANSI RF flanges at preferred torque.",
            "src": {
              "title": "Garlock GYLON Style 3522 Specification Sheet (April 2020)",
              "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock%20GYLON%C2%AE%20Style%203522%20Spec%20Sheet%20-%20April%202020.pdf",
              "pdf_page": 1,
              "printed_page": null
            }
          },
          "b": {
            "claim": "Garlock cannot specify a temperature limit for diaphragm use; geometry, displacement and speed affect performance, and 40°F–200°F service should be de-rated for speed and pressure.",
            "src": {
              "title": "Garlock GYLON Style 3522 Specification Sheet (April 2020)",
              "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock%20GYLON%C2%AE%20Style%203522%20Spec%20Sheet%20-%20April%202020.pdf",
              "pdf_page": 1,
              "printed_page": null
            }
          },
          "treatment": "Retain both statements and label the numeric maxima as sheet/flange material guidance, not a formed-diaphragm rating."
        }
      ],
      "capabilities": [],
      "manufacturer_evidence": [],
      "evidence": [
        {
          "id": "garlock-3522-uht-dairy-case",
          "productId": "garlock-gylon-style-3522",
          "application": "UHT dairy valves",
          "conditions": {
            "media": [
              "milk",
              "steam"
            ],
            "nominalSizes": "DN25-DN100",
            "processTemperature": "80°C",
            "sterilizationTemperature": "150°C",
            "pressure": "10 bar"
          },
          "result": "Test reported 150°C, 13,000 cycles and 8,000 hours.",
          "source": {
            "source": "Garlock Diaphragms 21202 EN-EU",
            "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock_Catalog_Diaphragms_21202_EN-EU_LR.pdf",
            "pdf_page": 7,
            "printed_page": "7"
          }
        },
        {
          "id": "garlock-3522-dosing-valve-seat-case",
          "productId": "garlock-gylon-style-3522",
          "application": "API 675 dosing pump valve seats",
          "componentScope": "Style 3522 cut gaskets used as inlet/outlet valve seats, not diaphragms",
          "conditions": {
            "media": "hydrocarbons",
            "outsideDiameter": "up to 270 mm",
            "temperature": "-30°C to +150°C",
            "strokeRate": "25-140 strokes/min"
          },
          "source": {
            "source": "Garlock Diaphragms 21202 EN-EU",
            "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock_Catalog_Diaphragms_21202_EN-EU_LR.pdf",
            "pdf_page": 7,
            "printed_page": "7"
          }
        }
      ],
      "selection_inputs": [],
      "omissions": [
        "No universal formed-diaphragm temperature, pressure, dimensions, stroke or ordering codes are published; application engineering is required.",
        "The case-study conditions on brochure pages 6–7 are application examples and are not copied as product ratings."
      ],
      "compatible_pumps": [],
      "pump_row_ids": [],
      "notes": [
        "2026-11-20: đưa từ database/_incoming/rubber-diaphragm/inem-garlock-research.json (Codex nghiên cứu 2026-11-20); giá trị giữ nguyên chuỗi catalogue, chưa đối chiếu lại toàn bộ."
      ],
      "applications": [
        "metering pumps",
        "dosing pumps",
        "diverting valves",
        "aseptic valves",
        "double diaphragm pumps",
        "SIP cleaning",
        "semiconductor",
        "pharmaceutical",
        "food and beverage"
      ],
      "spec": {
        "composition": "100% virgin modified PTFE on the current product page; the 2020 specification sheet prints Composition: PTFE.",
        "color": "Clear, translucent",
        "fluidServices": [
          "Strong acids",
          "caustics",
          "solvents",
          "food and beverage products"
        ],
        "publishedMaterialMaximums": {
          "temperature": "+500°F (+260°C)",
          "pressure": "800 psig (55 bar)",
          "dataScope": "general sheet-material/flange guide, not a diaphragm operating limit"
        },
        "flammability": "Will Not Support Flame",
        "bacterialGrowth": "Will Not Support",
        "certifications": [
          "FDA Regulation 21 CFR 177.1550",
          "3A Sanitary Standard #20",
          "NSF / ANSI Standard 61",
          "USP Class VI Chapter <87> and <88>",
          "USP Chapters <281> and <661>",
          "ADC Free"
        ],
        "diaphragmWarning": "Garlock states it cannot specify temperature limits for Style 3522 used as a diaphragm because geometry, displacement and speed affect performance; equipment used at 40°F to 200°F should be de-rated for speed and pressure."
      },
      "image": "assets/rubber-diaphragm/garlock-gylon-style-3522.webp",
      "sources": [
        {
          "title": "Garlock GYLON Style 3522 Specification Sheet (April 2020)",
          "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock%20GYLON%C2%AE%20Style%203522%20Spec%20Sheet%20-%20April%202020.pdf",
          "page": 1,
          "notes": "Material Properties / Typical Physical Properties / Notes; manufacturer specification sheet"
        },
        {
          "title": "Garlock Diaphragms 21202 EN-EU",
          "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock_Catalog_Diaphragms_21202_EN-EU_LR.pdf",
          "page": 3,
          "notes": "trang in 3; manufacturer catalogue"
        },
        {
          "title": "Garlock Style 3522 Diaphragm product page",
          "url": "https://www.garlock.com/product/style-3522-diaphragm",
          "page": null,
          "notes": "Product description / Specifications; manufacturer product page"
        },
        {
          "title": "KIDUCO — Garlock GYLON Style 3522",
          "url": "https://www.kiduco.com.vn/mang-bom-garlock-gylon-style-3522-diaphragm-material",
          "page": null,
          "notes": "Trang thương mại KIDUCO; không dùng làm nguồn thông số."
        },
        {
          "title": "KIDUCO — đại diện Garlock tại Việt Nam",
          "url": "https://www.kiduco.com.vn/kiduco-kien-dung-thuong-hieu-dai-dien-garlock-tai-viet-nam",
          "page": null,
          "notes": "KIDUCO commercial relationship"
        }
      ],
      "updated_at": "2026-11-20"
    },
    {
      "id": "garlock-one-up",
      "name": "Garlock ONE-UP",
      "brand": "Garlock",
      "model": "ONE-UP",
      "description": "Màng bơm màng (AODD) công nghiệp Garlock ONE-UP: mặt PTFE ướt liên kết lớp cao su gia cường, tra mã theo hãng / model bơm.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "kind": "pump-diaphragm",
      "product_level": "industrial pump diaphragm line",
      "tables": [
        {
          "id": "garlock-one-up-backing-temperature-ranges",
          "title": "Garlock ONE-UP backing temperature ranges",
          "columns": [
            "Backing",
            "Temperature range °C",
            "Temperature range °F"
          ],
          "rows": [
            [
              "Neoprene",
              "-10 to 93",
              "14 to 200"
            ],
            [
              "EPDM",
              "-10 to 137",
              "14 to 280"
            ],
            [
              "VITON®",
              "0 to 176",
              "32 to 350"
            ]
          ],
          "note": [
            "ONE-UP material/construction range published by Garlock; application suitability still requires evaluation"
          ],
          "notes": [],
          "source": {
            "title": "Garlock ONE-UP Pump Diaphragm",
            "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock%20One-Up%20Pump%20Diaphragm.pdf",
            "pdf_page": 1,
            "printed_page": null
          }
        },
        {
          "id": "garlock-one-up-ptfe-test-comparison",
          "title": "Conventional PTFE versus GORE PTFE test data",
          "columns": [
            "Property",
            "ASTM Method",
            "Sample Thickness",
            "Sample Width",
            "Conventional PTFE (Literature)",
            "GORE PTFE (Test Data)"
          ],
          "rows": [
            [
              "Flex Life (MM cycles)",
              "ASTM D-2176",
              "0.020 in.",
              "0.600 in.",
              "4.1",
              "70+*"
            ],
            [
              "Impact Strength (ft lbs/in)",
              "ASTM D-256",
              "0.220 in.",
              null,
              "2 - 3.5",
              "30.4"
            ],
            [
              "Tensile Strength (psi)",
              "ASTM D-638",
              "0.220 in.",
              null,
              "4000 - 5000",
              "14920"
            ],
            [
              "Mullins Burst (psi)",
              "ASTM D-3786",
              "0.020 in.",
              null,
              "180**",
              "540"
            ],
            [
              "Tensile Creep (1000hr, 1000psi)",
              "ASTM D-2990",
              "0.100 in.",
              null,
              "20% - 30%**",
              "9% - 10%"
            ]
          ],
          "note": [
            "laboratory material comparison, not a finished diaphragm dimensional or operating table"
          ],
          "notes": [
            "Sample dimensions compare conventional PTFE with Garlock PTFE for testing and do not represent actual diaphragm dimensions.",
            "* Test was stopped over time.",
            "** Actual test results for conventional PTFE film."
          ],
          "source": {
            "title": "Garlock ONE-UP Pump Diaphragm",
            "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock%20One-Up%20Pump%20Diaphragm.pdf",
            "pdf_page": 2,
            "printed_page": null
          }
        }
      ],
      "conflicts": [
        {
          "subject": "ONE-UP wetted-face PTFE description",
          "a": {
            "claim": "High performance PTFE GORE sheet.",
            "src": {
              "title": "Garlock ONE-UP Pump Diaphragm",
              "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock%20One-Up%20Pump%20Diaphragm.pdf",
              "pdf_page": 1,
              "printed_page": null
            }
          },
          "b": {
            "claim": "Proprietary 100% PTFE on wetted side.",
            "src": {
              "title": "Garlock Diaphragms 21202 EN-EU",
              "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock_Catalog_Diaphragms_21202_EN-EU_LR.pdf",
              "pdf_page": 5,
              "printed_page": null
            }
          },
          "treatment": "Treat as document-era terminology, not proof that every current configuration uses a separately branded GORE sheet; preserve source wording."
        },
        {
          "subject": "ONE-UP rubber-backing temperature ranges",
          "a": {
            "claim": "Neoprene -10°C to +93°C; EPDM -10°C to +137°C; Viton 0°C to +176°C.",
            "src": {
              "title": "Garlock ONE-UP Pump Diaphragm",
              "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock%20One-Up%20Pump%20Diaphragm.pdf",
              "pdf_page": 1,
              "printed_page": null
            }
          },
          "b": {
            "claim": "Neoprene -23°C to +93°C; EPDM and FDA EPDM -29°C to +149°C; Viton -7°C to +176°C.",
            "src": {
              "title": "Garlock ONE-UP Pump Diaphragm Ordering Catalogue DIA 6-3 (February 2020)",
              "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock_DIA_6-3_ONE-UP_Diaphragm_02.2020_EN-NA.pdf",
              "pdf_page": 3,
              "printed_page": null
            }
          },
          "treatment": "Retain source-specific ranges and the catalogue warning that actual diaphragm limits depend on geometry, displacement and speed; do not create a single universal range."
        }
      ],
      "capabilities": [],
      "manufacturer_evidence": [],
      "evidence": [
        {
          "id": "garlock-one-up-resin-case",
          "productId": "garlock-one-up",
          "application": "Resin transfer",
          "conditions": {
            "media": "resins with particles",
            "temperature": "85°C",
            "operation": "24/7"
          },
          "result": "Original OEM diaphragms lasted one to two months; the replacement ONE-UP diaphragm with neoprene backing lasted twelve months.",
          "source": {
            "source": "Garlock Diaphragms 21202 EN-EU",
            "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock_Catalog_Diaphragms_21202_EN-EU_LR.pdf",
            "pdf_page": 6,
            "printed_page": "6"
          }
        }
      ],
      "selection_inputs": [
        "company and contact information",
        "pump manufacturer",
        "pump type",
        "pump model",
        "pump size",
        "housing material: metal or plastic",
        "media",
        "abrasive service",
        "pressure",
        "temperature",
        "FDA requirement",
        "current diaphragm material",
        "diaphragm design",
        "connection styles",
        "outside diameter",
        "inside diameter",
        "number of bolt holes",
        "bolt-hole diameter",
        "remarks"
      ],
      "omissions": [
        "Ordering rows reproduce published pump models, outlets, part numbers and dimensions; they are not universal operating limits.",
        "The laboratory sample dimensions explicitly do not represent actual diaphragm dimensions."
      ],
      "compatible_pumps": [
        "ABEL",
        "ALMATEC",
        "ARO",
        "ASHTON",
        "BLAGDON",
        "DELLMECO",
        "DEPA",
        "FLOTRONIC",
        "FLUX",
        "GRACO",
        "TAPFLO",
        "VERDER",
        "VERSAMATIC",
        "WARREN RUPP",
        "WILDEN",
        "YAMADA"
      ],
      "pump_row_ids": [
        "garlock-one-up-order-001",
        "garlock-one-up-order-002",
        "garlock-one-up-order-003",
        "garlock-one-up-order-004",
        "garlock-one-up-order-005",
        "garlock-one-up-order-006",
        "garlock-one-up-order-007",
        "garlock-one-up-order-008",
        "garlock-one-up-order-009",
        "garlock-one-up-order-010",
        "garlock-one-up-order-011",
        "garlock-one-up-order-012",
        "garlock-one-up-order-013",
        "garlock-one-up-order-014",
        "garlock-one-up-order-015",
        "garlock-one-up-order-016",
        "garlock-one-up-order-017",
        "garlock-one-up-order-018",
        "garlock-one-up-order-019",
        "garlock-one-up-order-020",
        "garlock-one-up-order-021",
        "garlock-one-up-order-022",
        "garlock-one-up-order-023",
        "garlock-one-up-order-024",
        "garlock-one-up-order-025",
        "garlock-one-up-order-026",
        "garlock-one-up-order-027",
        "garlock-one-up-order-028",
        "garlock-one-up-order-029",
        "garlock-one-up-order-030",
        "garlock-one-up-order-031",
        "garlock-one-up-order-032",
        "garlock-one-up-order-033",
        "garlock-one-up-order-034",
        "garlock-one-up-order-035",
        "garlock-one-up-order-036",
        "garlock-one-up-order-037",
        "garlock-one-up-order-038",
        "garlock-one-up-order-039",
        "garlock-one-up-order-040",
        "garlock-one-up-order-041",
        "garlock-one-up-order-042",
        "garlock-one-up-order-043",
        "garlock-one-up-order-044",
        "garlock-one-up-order-045",
        "garlock-one-up-order-046",
        "garlock-one-up-order-047",
        "garlock-one-up-order-048",
        "garlock-one-up-order-049",
        "garlock-one-up-order-050",
        "garlock-one-up-order-051",
        "garlock-one-up-order-052",
        "garlock-one-up-order-053",
        "garlock-one-up-order-054",
        "garlock-one-up-order-055",
        "garlock-one-up-order-056",
        "garlock-one-up-order-057",
        "garlock-one-up-order-058",
        "garlock-one-up-order-059",
        "garlock-one-up-order-060",
        "garlock-one-up-order-061",
        "garlock-one-up-order-062",
        "garlock-one-up-order-063",
        "garlock-one-up-order-064",
        "garlock-one-up-order-065",
        "garlock-one-up-order-066",
        "garlock-one-up-order-067",
        "garlock-one-up-order-068",
        "garlock-one-up-order-069",
        "garlock-one-up-order-070",
        "garlock-one-up-order-071",
        "garlock-one-up-order-072",
        "garlock-one-up-order-073",
        "garlock-one-up-order-074",
        "garlock-one-up-order-075",
        "garlock-one-up-order-076",
        "garlock-one-up-order-077",
        "garlock-one-up-order-078",
        "garlock-one-up-order-079",
        "garlock-one-up-order-080",
        "garlock-one-up-order-081",
        "garlock-one-up-order-082",
        "garlock-one-up-order-083",
        "garlock-one-up-order-084",
        "garlock-one-up-order-085",
        "garlock-one-up-order-086",
        "garlock-one-up-order-087",
        "garlock-one-up-order-088",
        "garlock-one-up-order-089",
        "garlock-one-up-order-090",
        "garlock-one-up-order-091",
        "garlock-one-up-order-092",
        "garlock-one-up-order-093",
        "garlock-one-up-order-094",
        "garlock-one-up-order-095",
        "garlock-one-up-order-096",
        "garlock-one-up-order-097",
        "garlock-one-up-order-098",
        "garlock-one-up-order-099",
        "garlock-one-up-order-100",
        "garlock-one-up-order-101",
        "garlock-one-up-order-102",
        "garlock-one-up-order-103",
        "garlock-one-up-order-104",
        "garlock-one-up-order-105",
        "garlock-one-up-order-106",
        "garlock-one-up-order-107",
        "garlock-one-up-order-108",
        "garlock-one-up-order-109",
        "garlock-one-up-order-110",
        "garlock-one-up-order-111",
        "garlock-one-up-order-112",
        "garlock-one-up-order-113",
        "garlock-one-up-order-114",
        "garlock-one-up-order-115",
        "garlock-one-up-order-116",
        "garlock-one-up-order-117",
        "garlock-one-up-order-118",
        "garlock-one-up-order-119",
        "garlock-one-up-order-120",
        "garlock-one-up-order-121",
        "garlock-one-up-order-122",
        "garlock-one-up-order-123",
        "garlock-one-up-order-124",
        "garlock-one-up-order-125",
        "garlock-one-up-order-126",
        "garlock-one-up-order-127",
        "garlock-one-up-order-128",
        "garlock-one-up-order-129",
        "garlock-one-up-order-130",
        "garlock-one-up-order-131",
        "garlock-one-up-order-132",
        "garlock-one-up-order-133",
        "garlock-one-up-order-134",
        "garlock-one-up-order-135",
        "garlock-one-up-order-136",
        "garlock-one-up-order-137",
        "garlock-one-up-order-138",
        "garlock-one-up-order-139",
        "garlock-one-up-order-140",
        "garlock-one-up-order-141",
        "garlock-one-up-order-142",
        "garlock-one-up-order-143",
        "garlock-one-up-order-144",
        "garlock-one-up-order-145",
        "garlock-one-up-order-146",
        "garlock-one-up-order-147",
        "garlock-one-up-order-148",
        "garlock-one-up-order-149",
        "garlock-one-up-order-150",
        "garlock-one-up-order-151",
        "garlock-one-up-order-152",
        "garlock-one-up-order-153",
        "garlock-one-up-order-154",
        "garlock-one-up-order-155",
        "garlock-one-up-order-156",
        "garlock-one-up-order-157",
        "garlock-one-up-order-158",
        "garlock-one-up-order-159",
        "garlock-one-up-order-160",
        "garlock-one-up-order-161",
        "garlock-one-up-order-162",
        "garlock-one-up-order-163",
        "garlock-one-up-order-164",
        "garlock-one-up-order-165",
        "garlock-one-up-order-166",
        "garlock-one-up-order-167",
        "garlock-one-up-order-168",
        "garlock-one-up-order-169",
        "garlock-one-up-order-170",
        "garlock-one-up-order-171",
        "garlock-one-up-order-172",
        "garlock-one-up-order-173",
        "garlock-one-up-order-174",
        "garlock-one-up-order-175",
        "garlock-one-up-order-176",
        "garlock-one-up-order-177",
        "garlock-one-up-order-178",
        "garlock-one-up-order-179",
        "garlock-one-up-order-180",
        "garlock-one-up-order-181",
        "garlock-one-up-order-182",
        "garlock-one-up-order-183",
        "garlock-one-up-order-184",
        "garlock-one-up-order-185",
        "garlock-one-up-order-186",
        "garlock-one-up-order-187",
        "garlock-one-up-order-188"
      ],
      "notes": [
        "2026-11-20: đưa từ database/_incoming/rubber-diaphragm/inem-garlock-research.json (Codex nghiên cứu 2026-11-20); giá trị giữ nguyên chuỗi catalogue, chưa đối chiếu lại toàn bộ."
      ],
      "applications": [
        "air-operated diaphragm pumps",
        "chemical processing",
        "paint manufacturing",
        "solvent manufacturing",
        "detergent manufacturing",
        "wastewater treatment"
      ],
      "spec": {
        "construction": "One-piece composite with high-performance PTFE sheet on the wetted side bonded to reinforced rubber backing; patented rib construction.",
        "chemicalResistance": {
          "value": "all media in pH 0-14 range, except molten alkali metals and elemental fluorine",
          "dataScope": "manufacturer-published material resistance statement; application suitability must be evaluated"
        },
        "fieldServiceLife": {
          "value": "average 3.5 times longer than conventional PTFE diaphragms",
          "dataScope": "documented case histories/field testing, not a guaranteed cycle count for every application"
        },
        "physiologicalSafety": "FOR INDUSTRIAL USE ONLY. Not for use in food, drug, cosmetic or medical device manufacturing, processing or packaging operations.",
        "installation": "One-piece design; may incorporate bolt holes or a perimeter sealing bead.",
        "temperatureEvidence": {
          "2015AndEuBrochureRangesC": {
            "Neoprene": "-10 to +93",
            "EPDM": "-10 to +137",
            "Viton": "0 to +176"
          },
          "2020NorthAmericaCatalogueRangesC": {
            "Neoprene": "-23 to +93",
            "EPDM": "-29 to +149",
            "Viton": "-7 to +176",
            "FDA EPDM": "-29 to +149"
          },
          "operatingWarning": "Garlock states that actual diaphragm temperature limits cannot be universally specified because geometry, displacement and speed affect performance; equipment from 40°F to 200°F should be de-rated for speed and pressure.",
          "atexScope": "ATEX availability is limited to neoprene diaphragms used in ATEX-compliant pumps."
        }
      },
      "image": "assets/rubber-diaphragm/garlock-one-up.webp",
      "sources": [
        {
          "title": "Garlock ONE-UP Pump Diaphragm",
          "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock%20One-Up%20Pump%20Diaphragm.pdf",
          "page": 1,
          "notes": "manufacturer datasheet"
        },
        {
          "title": "Garlock ONE-UP Pump Diaphragm",
          "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock%20One-Up%20Pump%20Diaphragm.pdf",
          "page": 2,
          "notes": "manufacturer datasheet"
        },
        {
          "title": "Garlock Diaphragms 21202 EN-EU",
          "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock_Catalog_Diaphragms_21202_EN-EU_LR.pdf",
          "page": 5,
          "notes": "trang in 5; manufacturer catalogue"
        },
        {
          "title": "Garlock ONE-UP Pump Diaphragm Ordering Catalogue DIA 6-3 (February 2020)",
          "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock_DIA_6-3_ONE-UP_Diaphragm_02.2020_EN-NA.pdf",
          "page": null,
          "notes": "trang PDF 2-23; manufacturer ordering catalogue"
        },
        {
          "title": "KIDUCO — Garlock ONE-UP",
          "url": "https://www.kiduco.com.vn/mang-bom-garlock-one-up-pump-diaphragm",
          "page": null,
          "notes": "Trang thương mại KIDUCO; không dùng làm nguồn thông số."
        },
        {
          "title": "KIDUCO — đại diện Garlock tại Việt Nam",
          "url": "https://www.kiduco.com.vn/kiduco-kien-dung-thuong-hieu-dai-dien-garlock-tai-viet-nam",
          "page": null,
          "notes": "KIDUCO commercial relationship"
        }
      ],
      "updated_at": "2026-11-20"
    },
    {
      "id": "garlock-gylon-one-up",
      "name": "Garlock GYLON ONE-UP",
      "brand": "Garlock",
      "model": "GYLON ONE-UP",
      "description": "Màng bơm vệ sinh Garlock GYLON® ONE-UP (mã GY, theo catalogue là phù hợp FDA), tra mã theo hãng / model bơm.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "kind": "pump-diaphragm",
      "product_level": "sanitary pump diaphragm line",
      "tables": [],
      "conflicts": [
        {
          "subject": "GYLON ONE-UP minimum temperature",
          "a": {
            "claim": "+4°C (+40°F).",
            "src": {
              "title": "Garlock Diaphragms 21202 EN-EU",
              "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock_Catalog_Diaphragms_21202_EN-EU_LR.pdf",
              "pdf_page": 4,
              "printed_page": null
            }
          },
          "b": {
            "claim": "40°F / -4°C as printed; the conversion signs conflict.",
            "src": {
              "title": "Garlock GYLON ONE-UP Pump Diaphragm legacy product page",
              "url": "https://legacy.garlock.com/en/products/gylon-one-pump-diaphragm",
              "pdf_page": null,
              "printed_page": null
            }
          },
          "treatment": "Preserve the disagreement and do not silently choose a corrected conversion."
        },
        {
          "subject": "GY0045 outlet size for Wilden group 4 models",
          "a": {
            "claim": "Wilden M4/A4/P4/T4/W4/PX4/P400/PV400/PV420/PX400/PX430/XPX400 group row prints 1.5 in (38 mm).",
            "src": {
              "title": "Garlock ONE-UP Pump Diaphragm Ordering Catalogue DIA 6-3 (February 2020)",
              "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock_DIA_6-3_ONE-UP_Diaphragm_02.2020_EN-NA.pdf",
              "pdf_page": 21,
              "printed_page": null
            }
          },
          "b": {
            "claim": "Current GY0045 page describes the same listed Wilden models as 1-1/4 in equipment.",
            "src": {
              "title": "Garlock GYLON ONE-UP GY0045 product page",
              "url": "https://www.garlock.com/product/gy0045",
              "pdf_page": null,
              "printed_page": null
            }
          },
          "treatment": "Retain both published sizes and require application confirmation; do not silently normalize one source to the other."
        }
      ],
      "capabilities": [],
      "manufacturer_evidence": [],
      "evidence": [
        {
          "id": "garlock-gylon-one-up-pharma-case",
          "productId": "garlock-gylon-one-up",
          "application": "Pharmaceutical AODD pumps",
          "conditions": {
            "media": "acids, solvents and active substances",
            "pumpSizes": [
              "1 in",
              "1.5 in",
              "2 in"
            ],
            "temperature": "up to 130°C",
            "challenge": "dry running"
          },
          "result": "After twelve months, the customer decided to convert more than 80 units.",
          "source": {
            "source": "Garlock Diaphragms 21202 EN-EU",
            "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock_Catalog_Diaphragms_21202_EN-EU_LR.pdf",
            "pdf_page": 6,
            "printed_page": "6"
          }
        }
      ],
      "selection_inputs": [
        "company and contact information",
        "pump manufacturer",
        "pump type",
        "pump model",
        "pump size",
        "housing material: metal or plastic",
        "media",
        "abrasive service",
        "pressure",
        "temperature",
        "FDA requirement",
        "current diaphragm material",
        "diaphragm design",
        "connection styles",
        "outside diameter",
        "inside diameter",
        "number of bolt holes",
        "bolt-hole diameter",
        "remarks"
      ],
      "omissions": [
        "Ordering rows reproduce published pump models, outlets, part numbers and dimensions; application engineering remains required for operating limits."
      ],
      "compatible_pumps": [
        "ABEL",
        "ALMATEC",
        "ARO",
        "ASHTON",
        "BLAGDON",
        "DELLMECO",
        "DEPA",
        "FLOTRONIC",
        "FLUX",
        "GRACO",
        "TAPFLO",
        "VERDER",
        "VERSAMATIC",
        "WARREN RUPP",
        "WILDEN",
        "YAMADA"
      ],
      "pump_row_ids": [
        "garlock-one-up-order-015",
        "garlock-one-up-order-016",
        "garlock-one-up-order-017",
        "garlock-one-up-order-018",
        "garlock-one-up-order-019",
        "garlock-one-up-order-037",
        "garlock-one-up-order-038",
        "garlock-one-up-order-039",
        "garlock-one-up-order-040",
        "garlock-one-up-order-041",
        "garlock-one-up-order-043",
        "garlock-one-up-order-044",
        "garlock-one-up-order-045",
        "garlock-one-up-order-069",
        "garlock-one-up-order-070",
        "garlock-one-up-order-071",
        "garlock-one-up-order-072",
        "garlock-one-up-order-073",
        "garlock-one-up-order-074",
        "garlock-one-up-order-075",
        "garlock-one-up-order-085",
        "garlock-one-up-order-086",
        "garlock-one-up-order-087",
        "garlock-one-up-order-088",
        "garlock-one-up-order-089",
        "garlock-one-up-order-090",
        "garlock-one-up-order-091",
        "garlock-one-up-order-092",
        "garlock-one-up-order-094",
        "garlock-one-up-order-095",
        "garlock-one-up-order-097",
        "garlock-one-up-order-098",
        "garlock-one-up-order-100",
        "garlock-one-up-order-163",
        "garlock-one-up-order-164",
        "garlock-one-up-order-165",
        "garlock-one-up-order-166",
        "garlock-one-up-order-168",
        "garlock-one-up-order-169",
        "garlock-one-up-order-170",
        "garlock-one-up-order-171",
        "garlock-one-up-order-172",
        "garlock-one-up-order-173",
        "garlock-one-up-order-181"
      ],
      "notes": [
        "2026-11-20: đưa từ database/_incoming/rubber-diaphragm/inem-garlock-research.json (Codex nghiên cứu 2026-11-20); giá trị giữ nguyên chuỗi catalogue, chưa đối chiếu lại toàn bộ."
      ],
      "applications": [
        "air-operated diaphragm pumps for food and pharmaceutical applications"
      ],
      "spec": {
        "construction": "GYLON PTFE diaphragm material with proprietary EPDM rubber backing and the patented ONE-UP rib construction.",
        "temperatureMinimum": {
          "value": "+4°C (+40°F)",
          "dataScope": "finished GYLON ONE-UP line as published in the manufacturer brochure"
        },
        "temperatureMaximum": {
          "value": "+149°C (+300°F)",
          "dataScope": "finished GYLON ONE-UP line as published in the manufacturer brochure"
        },
        "serviceRestriction": "Recommended for non-abrasive service because it is not as abrasion resistant as industrial ONE-UP.",
        "certifications": [
          "GYLON: FDA Regulation 21 CFR 177.1550",
          "GYLON: 3A Standard",
          "GYLON: USP Class VI Chapter 87 & 88",
          "GYLON: USP Part 31, 281 and 661",
          "GYLON: EC 1935/2004 and EC 10/2011",
          "EPDM: FDA Regulation 21 CFR 177.2600"
        ],
        "installation": "One-piece design; may incorporate bolt holes or a perimeter sealing bead.",
        "temperatureEvidence": {
          "euBrochure": "+4°C (+40°F) to +149°C (+300°F)",
          "legacyPageAndKiduco": "40°F / -4°C minimum as printed; internally inconsistent Fahrenheit/Celsius conversion retained as a source conflict",
          "northAmericaBackingGraph": "FDA EPDM backing: -29°C to +149°C",
          "cipSipMaximum": "+149°C (+300°F)",
          "operatingWarning": "The ordering catalogue warns that actual diaphragm limits depend on geometry, displacement and speed."
        }
      },
      "image": "assets/rubber-diaphragm/garlock-gylon-one-up.webp",
      "sources": [
        {
          "title": "Garlock Diaphragms 21202 EN-EU",
          "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock_Catalog_Diaphragms_21202_EN-EU_LR.pdf",
          "page": 4,
          "notes": "trang in 4; manufacturer catalogue"
        },
        {
          "title": "Garlock ONE-UP Pump Diaphragm Ordering Catalogue DIA 6-3 (February 2020)",
          "url": "https://legacy.garlock.com/sites/default/files/documents/en/Garlock_DIA_6-3_ONE-UP_Diaphragm_02.2020_EN-NA.pdf",
          "page": null,
          "notes": "trang PDF 2-23; manufacturer ordering catalogue"
        },
        {
          "title": "Garlock GYLON ONE-UP Pump Diaphragm legacy product page",
          "url": "https://legacy.garlock.com/en/products/gylon-one-pump-diaphragm",
          "page": null,
          "notes": "manufacturer product page"
        },
        {
          "title": "KIDUCO — Garlock GYLON ONE-UP",
          "url": "https://www.kiduco.com.vn/mang-bom-garlock-gylon-one-up-pump-diaphragm",
          "page": null,
          "notes": "Trang thương mại KIDUCO; không dùng làm nguồn thông số."
        },
        {
          "title": "KIDUCO — đại diện Garlock tại Việt Nam",
          "url": "https://www.kiduco.com.vn/kiduco-kien-dung-thuong-hieu-dai-dien-garlock-tai-viet-nam",
          "page": null,
          "notes": "KIDUCO commercial relationship"
        }
      ],
      "updated_at": "2026-11-20"
    }
  ],
  "pump_rows": [
    {
      "id": "garlock-one-up-order-001",
      "pump": "ABEL",
      "section": "CM (Compact Membrane) Metal",
      "group": "*",
      "model_code": "",
      "model": "TBD",
      "outlet": "",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 4
    },
    {
      "id": "garlock-one-up-order-002",
      "pump": "ABEL",
      "section": "EM (Electromechanical Membrane)",
      "group": "*",
      "model_code": "",
      "model": "EM015",
      "outlet": "",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 4
    },
    {
      "id": "garlock-one-up-order-003",
      "pump": "ABEL",
      "section": "EM (Electromechanical Membrane)",
      "group": "*",
      "model_code": "",
      "model": "EM020",
      "outlet": "",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 4
    },
    {
      "id": "garlock-one-up-order-004",
      "pump": "ABEL",
      "section": "EM (Electromechanical Membrane)",
      "group": "*",
      "model_code": "",
      "model": "EM025",
      "outlet": "",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 4
    },
    {
      "id": "garlock-one-up-order-005",
      "pump": "ABEL",
      "section": "EM (Electromechanical Membrane)",
      "group": "*",
      "model_code": "",
      "model": "EM040",
      "outlet": "",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 4
    },
    {
      "id": "garlock-one-up-order-006",
      "pump": "ABEL",
      "section": "EM (Electromechanical Membrane)",
      "group": "*",
      "model_code": "",
      "model": "EM050",
      "outlet": "",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 4
    },
    {
      "id": "garlock-one-up-order-007",
      "pump": "ABEL",
      "section": "EM (Electromechanical Membrane)",
      "group": "*",
      "model_code": "",
      "model": "EM080",
      "outlet": "",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 4
    },
    {
      "id": "garlock-one-up-order-008",
      "pump": "ABEL",
      "section": "EM (Electromechanical Membrane)",
      "group": "*",
      "model_code": "",
      "model": "EM100",
      "outlet": "",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 4
    },
    {
      "id": "garlock-one-up-order-009",
      "pump": "ABEL",
      "section": "EM (Electromechanical Membrane)",
      "group": "*",
      "model_code": "",
      "model": "EM125",
      "outlet": "",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 4
    },
    {
      "id": "garlock-one-up-order-010",
      "pump": "ABEL",
      "section": "EM (Electromechanical Membrane)",
      "group": "*",
      "model_code": "",
      "model": "EM150",
      "outlet": "",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 4
    },
    {
      "id": "garlock-one-up-order-011",
      "pump": "ABEL",
      "section": "HM (Hydraulic Piston Membrane)Metal",
      "group": "*",
      "model_code": "",
      "model": "HMS",
      "outlet": "",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 4
    },
    {
      "id": "garlock-one-up-order-012",
      "pump": "ABEL",
      "section": "HM (Hydraulic Piston Membrane)Metal",
      "group": "*",
      "model_code": "",
      "model": "HMD",
      "outlet": "",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 4
    },
    {
      "id": "garlock-one-up-order-013",
      "pump": "ABEL",
      "section": "HMT/HMQ (Hydraulic Membrane)",
      "group": "*",
      "model_code": "",
      "model": "HMT",
      "outlet": "",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 4
    },
    {
      "id": "garlock-one-up-order-014",
      "pump": "ABEL",
      "section": "OTHER PUMPS",
      "group": "1",
      "model_code": "",
      "model": "Viking Type M",
      "outlet": "",
      "backings": {
        "neoprene": "PA0020",
        "epdm": "Call Garlock",
        "viton": "PA0303",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0020",
        "PA0303"
      ],
      "gylon": false,
      "page": 4
    },
    {
      "id": "garlock-one-up-order-015",
      "pump": "ALMATEC",
      "section": "",
      "group": "1",
      "model_code": "",
      "model": "A10, AD10, CX20, F10, E10U E10T, ET15, CX20E, CXM20",
      "outlet": ".375” (9.5 mm)",
      "backings": {
        "neoprene": "PA0110",
        "epdm": "PA0147 / GY0147",
        "viton": "PA0009",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0147",
        "PA0009",
        "PA0110",
        "PA0147"
      ],
      "gylon": true,
      "page": 5
    },
    {
      "id": "garlock-one-up-order-016",
      "pump": "ALMATEC",
      "section": "",
      "group": "2",
      "model_code": "",
      "model": "F20, B20, B20BN, E15E, E15T, A15, AD15, AD20, CX50, CXM50, CX50E, AD20, ET25",
      "outlet": ".5” (12.7 mm)",
      "backings": {
        "neoprene": "PA0109",
        "epdm": "PA0148 / GY0148",
        "viton": "PA0008",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0148",
        "PA0008",
        "PA0109",
        "PA0148"
      ],
      "gylon": true,
      "page": 5
    },
    {
      "id": "garlock-one-up-order-017",
      "pump": "ALMATEC",
      "section": "",
      "group": "3",
      "model_code": "",
      "model": "A25, AD25, AD32, B32, CX130, CXM130, E25, B326N",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0101",
        "epdm": "PA0149 / GY0149",
        "viton": "PA0107",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0149",
        "PA0101",
        "PA0107",
        "PA0149"
      ],
      "gylon": true,
      "page": 5
    },
    {
      "id": "garlock-one-up-order-018",
      "pump": "ALMATEC",
      "section": "",
      "group": "4",
      "model_code": "",
      "model": "A40, AD40, AD50 (NEW VERSION), B40, E40T, E40E, E40U, ET50",
      "outlet": "1.5” (38 mm)",
      "backings": {
        "neoprene": "PA0097",
        "epdm": "PA0150 / GY0150",
        "viton": "PA0108",
        "extraAbrasiveNeoprene": "PA0151",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0150",
        "PA0097",
        "PA0108",
        "PA0150",
        "PA0151"
      ],
      "gylon": true,
      "page": 5
    },
    {
      "id": "garlock-one-up-order-019",
      "pump": "ALMATEC",
      "section": "",
      "group": "5",
      "model_code": "",
      "model": "A50, AD50 (OLD VERSION), E50U, E50T, E50E",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "PA0025",
        "epdm": "PA0127 / GY0127",
        "viton": "PA0117",
        "extraAbrasiveNeoprene": "PA0025",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0127",
        "PA0025",
        "PA0117",
        "PA0127"
      ],
      "gylon": true,
      "page": 5
    },
    {
      "id": "garlock-one-up-order-020",
      "pump": "ARO",
      "section": "",
      "group": "*",
      "model_code": "",
      "model": "PD02P, PX01X",
      "outlet": ".25” (6.4 mm)",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 6
    },
    {
      "id": "garlock-one-up-order-021",
      "pump": "ARO",
      "section": "",
      "group": "1",
      "model_code": "",
      "model": "66605X-XXX, PD05P, PD05X, PM05",
      "outlet": ".5” (12.7 mm)",
      "backings": {
        "neoprene": "PA0096",
        "epdm": "PA0153",
        "viton": "PA0065",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0065",
        "PA0096",
        "PA0153"
      ],
      "gylon": false,
      "page": 6
    },
    {
      "id": "garlock-one-up-order-022",
      "pump": "ARO",
      "section": "",
      "group": "2",
      "model_code": "",
      "model": "66610X-XXX-C 66611X-XXX-C 6661AX-XXX-C6661BX-XXX-C 66612X-XXX-C 66613X-XXX-C",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0084",
        "epdm": "PA0154",
        "viton": "PA0035",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0035",
        "PA0084",
        "PA0154"
      ],
      "gylon": false,
      "page": 6
    },
    {
      "id": "garlock-one-up-order-023",
      "pump": "ARO",
      "section": "",
      "group": "3",
      "model_code": "",
      "model": "PM10X, PW10A, PD10P, PD10X",
      "outlet": "1” (25mm)",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "PA0407",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0407"
      ],
      "gylon": false,
      "page": 6
    },
    {
      "id": "garlock-one-up-order-024",
      "pump": "ARO",
      "section": "",
      "group": "4",
      "model_code": "",
      "model": "66615X-XXX-C 66616X-XXX-C 6661TX-XXX-C 6661UX-XXX-C 66617X-XXX-C 66618X-XXX-C",
      "outlet": "1.5” (38 mm)",
      "backings": {
        "neoprene": "PA0098",
        "epdm": "PA0156",
        "viton": "PA0066",
        "extraAbrasiveNeoprene": "PA0157",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0066",
        "PA0098",
        "PA0156",
        "PA0157"
      ],
      "gylon": false,
      "page": 6
    },
    {
      "id": "garlock-one-up-order-025",
      "pump": "ARO",
      "section": "",
      "group": "5",
      "model_code": "",
      "model": "6662XX-XXX-C (non-metallic)",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "PA0098",
        "epdm": "PA0156",
        "viton": "PA0066",
        "extraAbrasiveNeoprene": "PA0157",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0066",
        "PA0098",
        "PA0156",
        "PA0157"
      ],
      "gylon": false,
      "page": 6
    },
    {
      "id": "garlock-one-up-order-026",
      "pump": "ARO",
      "section": "",
      "group": "6",
      "model_code": "",
      "model": "PD20, PF20, PF20R, PM20R, PM20",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "PA0072",
        "epdm": "PA0142",
        "viton": "PA0143",
        "extraAbrasiveNeoprene": "PA0144",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0072",
        "PA0142",
        "PA0143",
        "PA0144"
      ],
      "gylon": false,
      "page": 6
    },
    {
      "id": "garlock-one-up-order-027",
      "pump": "ARO",
      "section": "",
      "group": "7",
      "model_code": "",
      "model": "PD20P, PD20E, (non-metallic)",
      "outlet": "2” (52mm)",
      "backings": {
        "neoprene": "PA0410**",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0410"
      ],
      "gylon": false,
      "page": 6
    },
    {
      "id": "garlock-one-up-order-028",
      "pump": "ARO",
      "section": "",
      "group": "8",
      "model_code": "",
      "model": "PD30, PH30F, PM30R, PM30, PD30S",
      "outlet": "3” (76.2 mm)",
      "backings": {
        "neoprene": "PA0118",
        "epdm": "PA0158",
        "viton": "PA0119",
        "extraAbrasiveNeoprene": "PA0118",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0118",
        "PA0119",
        "PA0158"
      ],
      "gylon": false,
      "page": 6
    },
    {
      "id": "garlock-one-up-order-029",
      "pump": "ASHTON",
      "section": "",
      "group": "1",
      "model_code": "",
      "model": "RW10, AT10",
      "outlet": ".375” (9 mm)",
      "backings": {
        "neoprene": "PA0122",
        "epdm": "PA0170",
        "viton": "PA0171",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0122",
        "PA0170",
        "PA0171"
      ],
      "gylon": false,
      "page": 7
    },
    {
      "id": "garlock-one-up-order-030",
      "pump": "ASHTON",
      "section": "",
      "group": "2",
      "model_code": "",
      "model": "AT15, RW15",
      "outlet": ".5” (12 mm)",
      "backings": {
        "neoprene": "PA0029",
        "epdm": "PA0172",
        "viton": "PA0010",
        "extraAbrasiveNeoprene": "PA0146",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0010",
        "PA0029",
        "PA0146",
        "PA0172"
      ],
      "gylon": false,
      "page": 7
    },
    {
      "id": "garlock-one-up-order-031",
      "pump": "ASHTON",
      "section": "",
      "group": "3",
      "model_code": "",
      "model": "RW25",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0030",
        "epdm": "PA0173",
        "viton": "PA0011",
        "extraAbrasiveNeoprene": "PA0174",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0011",
        "PA0030",
        "PA0173",
        "PA0174"
      ],
      "gylon": false,
      "page": 7
    },
    {
      "id": "garlock-one-up-order-032",
      "pump": "ASHTON",
      "section": "",
      "group": "4",
      "model_code": "",
      "model": "RW40, AT40",
      "outlet": "1.5” (38 mm)",
      "backings": {
        "neoprene": "PA0023",
        "epdm": "PA0175",
        "viton": "PA0176",
        "extraAbrasiveNeoprene": "PA0177",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0023",
        "PA0175",
        "PA0176",
        "PA0177"
      ],
      "gylon": false,
      "page": 7
    },
    {
      "id": "garlock-one-up-order-033",
      "pump": "ASHTON",
      "section": "",
      "group": "5",
      "model_code": "",
      "model": "RW50, AT50",
      "outlet": "2” (50 mm)",
      "backings": {
        "neoprene": "PA0073",
        "epdm": "PA0178",
        "viton": "PA0012",
        "extraAbrasiveNeoprene": "PA0073",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0012",
        "PA0073",
        "PA0178"
      ],
      "gylon": false,
      "page": 7
    },
    {
      "id": "garlock-one-up-order-034",
      "pump": "BLAGDON",
      "section": "",
      "group": "1",
      "model_code": "",
      "model": "Beaver 25, B25.05.PT.BB.XXX-X, B25.05. AA.W3.XXX / Plastic Pumps",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0018",
        "epdm": "PA0159",
        "viton": "PA0022",
        "extraAbrasiveNeoprene": "PA0160",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0018",
        "PA0022",
        "PA0159",
        "PA0160"
      ],
      "gylon": false,
      "page": 8
    },
    {
      "id": "garlock-one-up-order-035",
      "pump": "BLAGDON",
      "section": "",
      "group": "2",
      "model_code": "",
      "model": "Beaver 25, B25.05.XA.XB.XXS, X25.05. XA.XB.XXS / Metal Pumps",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0021",
        "epdm": "PA0161",
        "viton": "PA0028",
        "extraAbrasiveNeoprene": "PA0162",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0021",
        "PA0028",
        "PA0161",
        "PA0162"
      ],
      "gylon": false,
      "page": 8
    },
    {
      "id": "garlock-one-up-order-036",
      "pump": "BLAGDON",
      "section": "",
      "group": "3",
      "model_code": "",
      "model": "Beaver 50, B50.05.PX.XB.XXX-X, X50.05.XX.XB.XXX-XX All Models",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "PA0007",
        "epdm": "PA0163",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "PA0164",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0007",
        "PA0163",
        "PA0164"
      ],
      "gylon": false,
      "page": 8
    },
    {
      "id": "garlock-one-up-order-037",
      "pump": "DELLMECO",
      "section": "",
      "group": "1",
      "model_code": "",
      "model": "DM10",
      "outlet": ".375” (9.55 mm)",
      "backings": {
        "neoprene": "PA0110",
        "epdm": "PA0147 / GY0147",
        "viton": "PA0009",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0147",
        "PA0009",
        "PA0110",
        "PA0147"
      ],
      "gylon": true,
      "page": 9
    },
    {
      "id": "garlock-one-up-order-038",
      "pump": "DELLMECO",
      "section": "",
      "group": "2",
      "model_code": "",
      "model": "DM15 & DM20",
      "outlet": ".5” (12.7 mm)",
      "backings": {
        "neoprene": "PA0109",
        "epdm": "PA0148 / GY0148",
        "viton": "PA0008",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0148",
        "PA0008",
        "PA0109",
        "PA0148"
      ],
      "gylon": true,
      "page": 9
    },
    {
      "id": "garlock-one-up-order-039",
      "pump": "DELLMECO",
      "section": "",
      "group": "3",
      "model_code": "",
      "model": "DM25",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0101",
        "epdm": "PA0149 / GY0149",
        "viton": "PA0107",
        "extraAbrasiveNeoprene": "PA0157",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0149",
        "PA0101",
        "PA0107",
        "PA0149",
        "PA0157"
      ],
      "gylon": true,
      "page": 9
    },
    {
      "id": "garlock-one-up-order-040",
      "pump": "DELLMECO",
      "section": "",
      "group": "4",
      "model_code": "",
      "model": "DM40",
      "outlet": "1.5” (38 mm)",
      "backings": {
        "neoprene": "PA0097",
        "epdm": "PA0150 / GY0150",
        "viton": "PA0108",
        "extraAbrasiveNeoprene": "PA0151",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0150",
        "PA0097",
        "PA0108",
        "PA0150",
        "PA0151"
      ],
      "gylon": true,
      "page": 9
    },
    {
      "id": "garlock-one-up-order-041",
      "pump": "DELLMECO",
      "section": "",
      "group": "5",
      "model_code": "",
      "model": "DM50",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "PA0025",
        "epdm": "PA0127 / GY0127",
        "viton": "PA0117",
        "extraAbrasiveNeoprene": "PA0025",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0127",
        "PA0025",
        "PA0117",
        "PA0127"
      ],
      "gylon": true,
      "page": 9
    },
    {
      "id": "garlock-one-up-order-042",
      "pump": "DEPA",
      "section": "",
      "group": "1",
      "model_code": "",
      "model": "DL-15 METALLIC & NON-METALLIC",
      "outlet": ".5” (12.7 mm)",
      "backings": {
        "neoprene": "PA0049",
        "epdm": "PA0141",
        "viton": "PA0080",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0049",
        "PA0080",
        "PA0141"
      ],
      "gylon": false,
      "page": 10
    },
    {
      "id": "garlock-one-up-order-043",
      "pump": "DEPA",
      "section": "",
      "group": "2",
      "model_code": "",
      "model": "DL-25 METALLIC & NON-METALLIC",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0050",
        "epdm": "PA0086 / GY0086",
        "viton": "PA0057",
        "extraAbrasiveNeoprene": "PA0165",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0086",
        "PA0050",
        "PA0057",
        "PA0086",
        "PA0165"
      ],
      "gylon": true,
      "page": 10
    },
    {
      "id": "garlock-one-up-order-044",
      "pump": "DEPA",
      "section": "",
      "group": "3",
      "model_code": "",
      "model": "DL-40 METALLIC & NON-METALLIC",
      "outlet": "1.5” (38 mm)",
      "backings": {
        "neoprene": "PA0051",
        "epdm": "PA0121 / GY0121",
        "viton": "PA0067",
        "extraAbrasiveNeoprene": "PA0166",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0121",
        "PA0051",
        "PA0067",
        "PA0121",
        "PA0166"
      ],
      "gylon": true,
      "page": 10
    },
    {
      "id": "garlock-one-up-order-045",
      "pump": "DEPA",
      "section": "",
      "group": "4",
      "model_code": "",
      "model": "DL-50 METALLIC & NON-METALLIC",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "PA0052",
        "epdm": "PA0040 / GY0040",
        "viton": "PA0068",
        "extraAbrasiveNeoprene": "PA0140",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0040",
        "PA0040",
        "PA0052",
        "PA0068",
        "PA0140"
      ],
      "gylon": true,
      "page": 10
    },
    {
      "id": "garlock-one-up-order-046",
      "pump": "DEPA",
      "section": "",
      "group": "5",
      "model_code": "",
      "model": "DL-80 METALLIC & NON-METALLIC",
      "outlet": "3” (76 mm)",
      "backings": {
        "neoprene": "PA0053",
        "epdm": "PA0167",
        "viton": "PA0099",
        "extraAbrasiveNeoprene": "PA0053",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0053",
        "PA0099",
        "PA0167"
      ],
      "gylon": false,
      "page": 10
    },
    {
      "id": "garlock-one-up-order-047",
      "pump": "FLOTRONIC",
      "section": "",
      "group": "1",
      "model_code": "",
      "model": "300, 500, 710, 900",
      "outlet": "1” (25 mm) - 1.5” (38 mm) - 2” (52 mm)",
      "backings": {
        "neoprene": "PA0082",
        "epdm": "PA0169",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "PA0138",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0082",
        "PA0138",
        "PA0169"
      ],
      "gylon": false,
      "page": 11
    },
    {
      "id": "garlock-one-up-order-048",
      "pump": "FLOTRONIC",
      "section": "Series 1” through 2”",
      "group": "2",
      "model_code": "",
      "model": "300, 500, 710, 900 Modified 1” through 2”",
      "outlet": "1” (25 mm) - 1.5” (38 mm) - 2” (51 mm)",
      "backings": {
        "neoprene": "PA0256",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0256"
      ],
      "gylon": false,
      "page": 11
    },
    {
      "id": "garlock-one-up-order-049",
      "pump": "FLOTRONIC",
      "section": "Series 1” through 2”",
      "group": "3",
      "model_code": "",
      "model": "300, 500, 710, 900 HI-FLO 2” through 3”",
      "outlet": "2” (51 mm) - 3” (76.2 mm)",
      "backings": {
        "neoprene": "PA0258",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0258"
      ],
      "gylon": false,
      "page": 11
    },
    {
      "id": "garlock-one-up-order-050",
      "pump": "FLUX",
      "section": "",
      "group": "1",
      "model_code": "",
      "model": "FDM 12",
      "outlet": ".5\" (12.7 mm)",
      "backings": {
        "neoprene": "PA0096",
        "epdm": "Call Garlock",
        "viton": "PA0065",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0065",
        "PA0096"
      ],
      "gylon": false,
      "page": 12
    },
    {
      "id": "garlock-one-up-order-051",
      "pump": "FLUX",
      "section": "",
      "group": "2",
      "model_code": "",
      "model": "FDM 25",
      "outlet": "1\" (25 mm)",
      "backings": {
        "neoprene": "PA0084",
        "epdm": "PA0154",
        "viton": "PA0035",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0035",
        "PA0084",
        "PA0154"
      ],
      "gylon": false,
      "page": 12
    },
    {
      "id": "garlock-one-up-order-052",
      "pump": "FLUX",
      "section": "",
      "group": "3",
      "model_code": "",
      "model": "FDM 40",
      "outlet": "1.5\" (38 mm)",
      "backings": {
        "neoprene": "PA0098",
        "epdm": "PA0156",
        "viton": "PA0066",
        "extraAbrasiveNeoprene": "PA0157",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0066",
        "PA0098",
        "PA0156",
        "PA0157"
      ],
      "gylon": false,
      "page": 12
    },
    {
      "id": "garlock-one-up-order-053",
      "pump": "FLUX",
      "section": "",
      "group": "*",
      "model_code": "",
      "model": "RFM 10 / RFML 10",
      "outlet": "TBD",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 12
    },
    {
      "id": "garlock-one-up-order-054",
      "pump": "FLUX",
      "section": "",
      "group": "*",
      "model_code": "",
      "model": "RFM 15 / RFML 15",
      "outlet": "TBD",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 12
    },
    {
      "id": "garlock-one-up-order-055",
      "pump": "FLUX",
      "section": "",
      "group": "*",
      "model_code": "",
      "model": "RFM 25 / RFML 25",
      "outlet": "TBD",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 12
    },
    {
      "id": "garlock-one-up-order-056",
      "pump": "FLUX",
      "section": "",
      "group": "*",
      "model_code": "",
      "model": "RFM 40",
      "outlet": "TBD",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 12
    },
    {
      "id": "garlock-one-up-order-057",
      "pump": "FLUX",
      "section": "",
      "group": "*",
      "model_code": "",
      "model": "RFM 50",
      "outlet": "TBD",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 12
    },
    {
      "id": "garlock-one-up-order-058",
      "pump": "GRACO",
      "section": "",
      "group": "*",
      "model_code": "N/A",
      "model": "Husky 205",
      "outlet": ".25” (6.4 mm)",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 13
    },
    {
      "id": "garlock-one-up-order-059",
      "pump": "GRACO",
      "section": "",
      "group": "1",
      "model_code": "D3XXX",
      "model": "Husky 307",
      "outlet": ".375” (9.5 mm)",
      "backings": {
        "neoprene": "PA0122",
        "epdm": "PA0170",
        "viton": "PA0171",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0122",
        "PA0170",
        "PA0171"
      ],
      "gylon": false,
      "page": 13
    },
    {
      "id": "garlock-one-up-order-060",
      "pump": "GRACO",
      "section": "",
      "group": "2",
      "model_code": "24107",
      "model": "Husky 715, 716 & 515",
      "outlet": ".75” (19.1 mm)",
      "backings": {
        "neoprene": "PA0029",
        "epdm": "PA0172",
        "viton": "PA0010",
        "extraAbrasiveNeoprene": "PA0146",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0010",
        "PA0029",
        "PA0146",
        "PA0172"
      ],
      "gylon": false,
      "page": 13
    },
    {
      "id": "garlock-one-up-order-061",
      "pump": "GRACO",
      "section": "",
      "group": "3",
      "model_code": "N/A",
      "model": "1030 / OLD",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0021",
        "epdm": "PA0161",
        "viton": "PA0028",
        "extraAbrasiveNeoprene": "PA0162",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0021",
        "PA0028",
        "PA0161",
        "PA0162"
      ],
      "gylon": false,
      "page": 13
    },
    {
      "id": "garlock-one-up-order-062",
      "pump": "GRACO",
      "section": "",
      "group": "4",
      "model_code": "N/A",
      "model": "Husky 1030",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0030",
        "epdm": "PA0173",
        "viton": "PA0011",
        "extraAbrasiveNeoprene": "PA0174",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0011",
        "PA0030",
        "PA0173",
        "PA0174"
      ],
      "gylon": false,
      "page": 13
    },
    {
      "id": "garlock-one-up-order-063",
      "pump": "GRACO",
      "section": "",
      "group": "4",
      "model_code": "FX1XXX",
      "model": "Husky 1040 & 1040 DOUBLE",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0030",
        "epdm": "PA0173",
        "viton": "PA0011",
        "extraAbrasiveNeoprene": "PA0174",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0011",
        "PA0030",
        "PA0173",
        "PA0174"
      ],
      "gylon": false,
      "page": 13
    },
    {
      "id": "garlock-one-up-order-064",
      "pump": "GRACO",
      "section": "",
      "group": "5",
      "model_code": "FX2XXX, 1590SXXXX",
      "model": "Husky 1590",
      "outlet": "1.5” (38 mm)",
      "backings": {
        "neoprene": "PA0023",
        "epdm": "PA0175",
        "viton": "PA0176",
        "extraAbrasiveNeoprene": "PA0177",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0023",
        "PA0175",
        "PA0176",
        "PA0177"
      ],
      "gylon": false,
      "page": 13
    },
    {
      "id": "garlock-one-up-order-065",
      "pump": "GRACO",
      "section": "",
      "group": "6",
      "model_code": "N/A",
      "model": "Husky 2140",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "PA0073",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "PA0073",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0073"
      ],
      "gylon": false,
      "page": 13
    },
    {
      "id": "garlock-one-up-order-066",
      "pump": "GRACO",
      "section": "",
      "group": "6",
      "model_code": "DX2DXXXX, DX2DXXXX, DF3DXXXX, DF4DXXXX, FX3XXXX",
      "model": "(METALLIC & NON-METALLIC) Husky 2150",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "PA0073",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "PA0073",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0073"
      ],
      "gylon": false,
      "page": 13
    },
    {
      "id": "garlock-one-up-order-067",
      "pump": "GRACO",
      "section": "",
      "group": "*",
      "model_code": "3300X-XXXXXX, 3150SXXXXX",
      "model": "Husky 3275",
      "outlet": "3” (76 mm)",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 13
    },
    {
      "id": "garlock-one-up-order-068",
      "pump": "TAPFLO",
      "section": "",
      "group": "*",
      "model_code": "",
      "model": "TR9",
      "outlet": ".25” (6.4 mm)",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 14
    },
    {
      "id": "garlock-one-up-order-069",
      "pump": "TAPFLO",
      "section": "",
      "group": "1",
      "model_code": "",
      "model": "T20, TR20",
      "outlet": ".375” (9.5 mm)",
      "backings": {
        "neoprene": "PA0110",
        "epdm": "PA0147 / GY0147",
        "viton": "PA0009",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0147",
        "PA0009",
        "PA0110",
        "PA0147"
      ],
      "gylon": true,
      "page": 14
    },
    {
      "id": "garlock-one-up-order-070",
      "pump": "TAPFLO",
      "section": "",
      "group": "1",
      "model_code": "",
      "model": "T25",
      "outlet": ".375” (9.5 mm)",
      "backings": {
        "neoprene": "PA0110",
        "epdm": "PA0147 / GY0147",
        "viton": "PA0009",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0147",
        "PA0009",
        "PA0110",
        "PA0147"
      ],
      "gylon": true,
      "page": 14
    },
    {
      "id": "garlock-one-up-order-071",
      "pump": "TAPFLO",
      "section": "",
      "group": "2",
      "model_code": "",
      "model": "T50",
      "outlet": ".5” (12.7 mm)",
      "backings": {
        "neoprene": "PA0109",
        "epdm": "PA0148 / GY0148",
        "viton": "PA0008",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0148",
        "PA0008",
        "PA0109",
        "PA0148"
      ],
      "gylon": true,
      "page": 14
    },
    {
      "id": "garlock-one-up-order-072",
      "pump": "TAPFLO",
      "section": "",
      "group": "2",
      "model_code": "",
      "model": "T70",
      "outlet": ".5” (12.7 mm)",
      "backings": {
        "neoprene": "PA0109",
        "epdm": "PA0148 / GY0148",
        "viton": "PA0008",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0148",
        "PA0008",
        "PA0109",
        "PA0148"
      ],
      "gylon": true,
      "page": 14
    },
    {
      "id": "garlock-one-up-order-073",
      "pump": "TAPFLO",
      "section": "",
      "group": "3",
      "model_code": "",
      "model": "T100, T120",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0101",
        "epdm": "PA0149 / GY0149",
        "viton": "PA0107",
        "extraAbrasiveNeoprene": "PA0157",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0149",
        "PA0101",
        "PA0107",
        "PA0149",
        "PA0157"
      ],
      "gylon": true,
      "page": 14
    },
    {
      "id": "garlock-one-up-order-074",
      "pump": "TAPFLO",
      "section": "",
      "group": "4",
      "model_code": "",
      "model": "T200, T220",
      "outlet": "1.5\" (38 mm)",
      "backings": {
        "neoprene": "PA0097",
        "epdm": "PA0150 / GY0150",
        "viton": "PA0108",
        "extraAbrasiveNeoprene": "PA0151",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0150",
        "PA0097",
        "PA0108",
        "PA0150",
        "PA0151"
      ],
      "gylon": true,
      "page": 14
    },
    {
      "id": "garlock-one-up-order-075",
      "pump": "TAPFLO",
      "section": "",
      "group": "5",
      "model_code": "",
      "model": "T400, T420",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "PA0025",
        "epdm": "PA0127 / GY0127",
        "viton": "PA0117",
        "extraAbrasiveNeoprene": "PA0025",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0127",
        "PA0025",
        "PA0117",
        "PA0127"
      ],
      "gylon": true,
      "page": 14
    },
    {
      "id": "garlock-one-up-order-076",
      "pump": "TAPFLO",
      "section": "",
      "group": "*",
      "model_code": "",
      "model": "T800, T820",
      "outlet": "3” (76.2 mm)",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 14
    },
    {
      "id": "garlock-one-up-order-077",
      "pump": "VERDER",
      "section": "VA SERIES MODEL",
      "group": "*",
      "model_code": "",
      "model": "VA8",
      "outlet": ".25” (6.4 mm)",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 15
    },
    {
      "id": "garlock-one-up-order-078",
      "pump": "VERDER",
      "section": "VA SERIES MODEL",
      "group": "1",
      "model_code": "",
      "model": "VA10",
      "outlet": ".375” (9.5 mm)",
      "backings": {
        "neoprene": "PA0122",
        "epdm": "PA0170",
        "viton": "PA0171",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0122",
        "PA0170",
        "PA0171"
      ],
      "gylon": false,
      "page": 15
    },
    {
      "id": "garlock-one-up-order-079",
      "pump": "VERDER",
      "section": "VA SERIES MODEL",
      "group": "2",
      "model_code": "",
      "model": "VA15",
      "outlet": ".5” (12.7 mm)",
      "backings": {
        "neoprene": "PA0029",
        "epdm": "PA0172",
        "viton": "PA0010",
        "extraAbrasiveNeoprene": "PA0146",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0010",
        "PA0029",
        "PA0146",
        "PA0172"
      ],
      "gylon": false,
      "page": 15
    },
    {
      "id": "garlock-one-up-order-080",
      "pump": "VERDER",
      "section": "VA SERIES MODEL",
      "group": "3",
      "model_code": "",
      "model": "VA20",
      "outlet": ".75” (19.1 mm)",
      "backings": {
        "neoprene": "PA0029",
        "epdm": "PA0172",
        "viton": "PA0010",
        "extraAbrasiveNeoprene": "PA0146",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0010",
        "PA0029",
        "PA0146",
        "PA0172"
      ],
      "gylon": false,
      "page": 15
    },
    {
      "id": "garlock-one-up-order-081",
      "pump": "VERDER",
      "section": "VA SERIES MODEL",
      "group": "4",
      "model_code": "",
      "model": "VA25",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0030",
        "epdm": "PA0173",
        "viton": "PA0011",
        "extraAbrasiveNeoprene": "PA0174",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0011",
        "PA0030",
        "PA0173",
        "PA0174"
      ],
      "gylon": false,
      "page": 15
    },
    {
      "id": "garlock-one-up-order-082",
      "pump": "VERDER",
      "section": "VA SERIES MODEL",
      "group": "5",
      "model_code": "",
      "model": "VA40",
      "outlet": "1.5” (38 mm)",
      "backings": {
        "neoprene": "PA0023",
        "epdm": "PA0175",
        "viton": "PA0176",
        "extraAbrasiveNeoprene": "PA0177",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0023",
        "PA0175",
        "PA0176",
        "PA0177"
      ],
      "gylon": false,
      "page": 15
    },
    {
      "id": "garlock-one-up-order-083",
      "pump": "VERDER",
      "section": "VA SERIES MODEL",
      "group": "6",
      "model_code": "",
      "model": "VA50",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "PA0073",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "PA0173",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0073",
        "PA0173"
      ],
      "gylon": false,
      "page": 15
    },
    {
      "id": "garlock-one-up-order-084",
      "pump": "VERDER",
      "section": "PURE SERIES MODEL",
      "group": "*",
      "model_code": "",
      "model": "VA-P08",
      "outlet": ".25\" (6.4 mm)",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 15
    },
    {
      "id": "garlock-one-up-order-085",
      "pump": "VERDER",
      "section": "PURE SERIES MODEL",
      "group": "7",
      "model_code": "",
      "model": "VA-P10, VDP-D 10",
      "outlet": ".375\" (9.5 mm)",
      "backings": {
        "neoprene": "PA0110",
        "epdm": "PA0147 / GY0147",
        "viton": "PA0009",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0147",
        "PA0009",
        "PA0110",
        "PA0147"
      ],
      "gylon": true,
      "page": 15
    },
    {
      "id": "garlock-one-up-order-086",
      "pump": "VERDER",
      "section": "PURE SERIES MODEL",
      "group": "8",
      "model_code": "",
      "model": "VA-P15, VDP-D 15",
      "outlet": ".5\" (12.7 mm)",
      "backings": {
        "neoprene": "PA0109",
        "epdm": "PA0148 / GY0148",
        "viton": "PA0008",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0148",
        "PA0008",
        "PA0109",
        "PA0148"
      ],
      "gylon": true,
      "page": 15
    },
    {
      "id": "garlock-one-up-order-087",
      "pump": "VERDER",
      "section": "PURE SERIES MODEL",
      "group": "8",
      "model_code": "",
      "model": "VDP-D 20",
      "outlet": ".75\" (19.1 mm)",
      "backings": {
        "neoprene": "PA0109",
        "epdm": "PA0148 / GY0148",
        "viton": "PA0008",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0148",
        "PA0008",
        "PA0109",
        "PA0148"
      ],
      "gylon": true,
      "page": 15
    },
    {
      "id": "garlock-one-up-order-088",
      "pump": "VERDER",
      "section": "PURE SERIES MODEL",
      "group": "9",
      "model_code": "",
      "model": "VA-P25, VDP-D 25",
      "outlet": "1\" (25 mm)",
      "backings": {
        "neoprene": "PA0101",
        "epdm": "PA0149 / GY0149",
        "viton": "PA0107",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0149",
        "PA0101",
        "PA0107",
        "PA0149"
      ],
      "gylon": true,
      "page": 15
    },
    {
      "id": "garlock-one-up-order-089",
      "pump": "VERDER",
      "section": "PURE SERIES MODEL",
      "group": "9",
      "model_code": "",
      "model": "VDP-D 32",
      "outlet": "1.25\" (31.8 mm)",
      "backings": {
        "neoprene": "PA0101",
        "epdm": "PA0149 / GY0149",
        "viton": "PA0107",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0149",
        "PA0101",
        "PA0107",
        "PA0149"
      ],
      "gylon": true,
      "page": 15
    },
    {
      "id": "garlock-one-up-order-090",
      "pump": "VERDER",
      "section": "PURE SERIES MODEL",
      "group": "10",
      "model_code": "",
      "model": "VA-P40, VDP-D 40",
      "outlet": "1.5\" (38 mm)",
      "backings": {
        "neoprene": "PA0097",
        "epdm": "PA0150 / GY0150",
        "viton": "PA0108",
        "extraAbrasiveNeoprene": "PA0151",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0150",
        "PA0097",
        "PA0108",
        "PA0150",
        "PA0151"
      ],
      "gylon": true,
      "page": 15
    },
    {
      "id": "garlock-one-up-order-091",
      "pump": "VERDER",
      "section": "PURE SERIES MODEL",
      "group": "11",
      "model_code": "",
      "model": "VA-P50, VDP-D 50",
      "outlet": "2\" (51 mm)",
      "backings": {
        "neoprene": "PA0025",
        "epdm": "PA0127 / GY0127",
        "viton": "PA0117",
        "extraAbrasiveNeoprene": "PA0025",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0127",
        "PA0025",
        "PA0117",
        "PA0127"
      ],
      "gylon": true,
      "page": 15
    },
    {
      "id": "garlock-one-up-order-092",
      "pump": "VERSAMATIC",
      "section": "",
      "group": "1",
      "model_code": "",
      "model": "V5, PVM, KVM, TVM, SVM, HVM, VM",
      "outlet": ".5” (12.7 mm)",
      "backings": {
        "neoprene": "PA0081",
        "epdm": "PA0199 / GY0199",
        "viton": "PA0031",
        "extraAbrasiveNeoprene": "PA0235",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0199",
        "PA0031",
        "PA0081",
        "PA0199",
        "PA0235"
      ],
      "gylon": true,
      "page": 16
    },
    {
      "id": "garlock-one-up-order-093",
      "pump": "VERSAMATIC",
      "section": "",
      "group": "*",
      "model_code": "",
      "model": "E5 / (New Pump)",
      "outlet": ".5” (12.7 mm)",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 16
    },
    {
      "id": "garlock-one-up-order-094",
      "pump": "VERSAMATIC",
      "section": "",
      "group": "2",
      "model_code": "",
      "model": "E1,E1P, E1K, V1, V1P, V1K, P1, PVM, KVM",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0095",
        "epdm": "PA0183 / GY0183",
        "viton": "PA0039",
        "extraAbrasiveNeoprene": "PA0139",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0183",
        "PA0039",
        "PA0095",
        "PA0139",
        "PA0183"
      ],
      "gylon": true,
      "page": 16
    },
    {
      "id": "garlock-one-up-order-095",
      "pump": "VERSAMATIC",
      "section": "",
      "group": "3",
      "model_code": "",
      "model": "E4,V4",
      "outlet": "1.25” (32 mm)",
      "backings": {
        "neoprene": "PA0078",
        "epdm": "PA0045 / GY0045",
        "viton": "PA0083",
        "extraAbrasiveNeoprene": "PA0014",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0045",
        "PA0014",
        "PA0045",
        "PA0078",
        "PA0083"
      ],
      "gylon": true,
      "page": 16
    },
    {
      "id": "garlock-one-up-order-096",
      "pump": "VERSAMATIC",
      "section": "",
      "group": "*",
      "model_code": "",
      "model": "E4P, E4K / (New Pump)",
      "outlet": "1.25” (32 mm)",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 16
    },
    {
      "id": "garlock-one-up-order-097",
      "pump": "VERSAMATIC",
      "section": "",
      "group": "4",
      "model_code": "",
      "model": "E2, V2, V2FV, U2 (Beaded)",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "PA0075",
        "epdm": "PA0044 / GY0044",
        "viton": "PA0094",
        "extraAbrasiveNeoprene": "PA0015",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0044",
        "PA0015",
        "PA0044",
        "PA0075",
        "PA0094"
      ],
      "gylon": true,
      "page": 16
    },
    {
      "id": "garlock-one-up-order-098",
      "pump": "VERSAMATIC",
      "section": "",
      "group": "5",
      "model_code": "",
      "model": "E2P, E2K, P2 (Bolted)",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "PA0042",
        "epdm": "PA0184 / GY0184",
        "viton": "PA0043",
        "extraAbrasiveNeoprene": "PA0042",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0184",
        "PA0042",
        "PA0043",
        "PA0184"
      ],
      "gylon": true,
      "page": 16
    },
    {
      "id": "garlock-one-up-order-099",
      "pump": "VERSAMATIC",
      "section": "",
      "group": "6",
      "model_code": "",
      "model": "E2 HP",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "PA0315",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0315"
      ],
      "gylon": false,
      "page": 16
    },
    {
      "id": "garlock-one-up-order-100",
      "pump": "VERSAMATIC",
      "section": "",
      "group": "7",
      "model_code": "",
      "model": "E3,V3",
      "outlet": "3” (76 mm)",
      "backings": {
        "neoprene": "PA0087",
        "epdm": "PA0091 / GY0091",
        "viton": "PA0033",
        "extraAbrasiveNeoprene": "PA0046",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0091",
        "PA0033",
        "PA0046",
        "PA0087",
        "PA0091"
      ],
      "gylon": true,
      "page": 16
    },
    {
      "id": "garlock-one-up-order-101",
      "pump": "WARREN RUPP",
      "section": "S Series Model",
      "group": "2",
      "model_code": "",
      "model": "SE 1/2-A",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0084",
        "epdm": "PA0154",
        "viton": "PA0035",
        "extraAbrasiveNeoprene": "PA0084",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0035",
        "PA0084",
        "PA0154"
      ],
      "gylon": false,
      "page": 17
    },
    {
      "id": "garlock-one-up-order-102",
      "pump": "WARREN RUPP",
      "section": "S Series Model",
      "group": "2",
      "model_code": "",
      "model": "SB1-A, SB25-A",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0084",
        "epdm": "PA0154",
        "viton": "PA0035",
        "extraAbrasiveNeoprene": "PA0084",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0035",
        "PA0084",
        "PA0154"
      ],
      "gylon": false,
      "page": 17
    },
    {
      "id": "garlock-one-up-order-103",
      "pump": "WARREN RUPP",
      "section": "S Series Model",
      "group": "6",
      "model_code": "",
      "model": "SB1-1/2-A, SB1-1/2-H, SB40-A",
      "outlet": "1.5” (32 mm)",
      "backings": {
        "neoprene": "PA0090",
        "epdm": "PA0136",
        "viton": "PA0037",
        "extraAbrasiveNeoprene": "PA0137",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0037",
        "PA0090",
        "PA0136",
        "PA0137"
      ],
      "gylon": false,
      "page": 17
    },
    {
      "id": "garlock-one-up-order-104",
      "pump": "WARREN RUPP",
      "section": "S Series Model",
      "group": "7",
      "model_code": "",
      "model": "SB2-A",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "PA0085",
        "epdm": "PA0191",
        "viton": "PA0038",
        "extraAbrasiveNeoprene": "PA0054",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0038",
        "PA0054",
        "PA0085",
        "PA0191"
      ],
      "gylon": false,
      "page": 17
    },
    {
      "id": "garlock-one-up-order-105",
      "pump": "WARREN RUPP",
      "section": "S Series Model",
      "group": "10",
      "model_code": "",
      "model": "SB3-A",
      "outlet": "3” (76.2 mm)",
      "backings": {
        "neoprene": "PA0048",
        "epdm": "PA0196",
        "viton": "PA0056",
        "extraAbrasiveNeoprene": "PA0048",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0048",
        "PA0056",
        "PA0196"
      ],
      "gylon": false,
      "page": 17
    },
    {
      "id": "garlock-one-up-order-106",
      "pump": "WARREN RUPP",
      "section": "S Series Model",
      "group": "10",
      "model_code": "",
      "model": "SB4-A (12 Bolt Hole)",
      "outlet": "4” (102 mm)",
      "backings": {
        "neoprene": "PA0048",
        "epdm": "PA0196",
        "viton": "PA0056",
        "extraAbrasiveNeoprene": "PA0048",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0048",
        "PA0056",
        "PA0196"
      ],
      "gylon": false,
      "page": 17
    },
    {
      "id": "garlock-one-up-order-107",
      "pump": "WARREN RUPP",
      "section": "E Series Model",
      "group": "*",
      "model_code": "",
      "model": "E02",
      "outlet": ".25” (6.4 mm)",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [],
      "gylon": false,
      "page": 17
    },
    {
      "id": "garlock-one-up-order-108",
      "pump": "WARREN RUPP",
      "section": "E Series Model",
      "group": "1",
      "model_code": "",
      "model": "EB1/2-A, EB1/2-T",
      "outlet": ".5” (12.7 mm)",
      "backings": {
        "neoprene": "PA0088",
        "epdm": "Call Garlock",
        "viton": "PA0034",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0034",
        "PA0088"
      ],
      "gylon": false,
      "page": 17
    },
    {
      "id": "garlock-one-up-order-109",
      "pump": "WARREN RUPP",
      "section": "E Series Model",
      "group": "2",
      "model_code": "",
      "model": "EB1SM, EB1A, EB1M, EB1-1/2SM EB1-1/2A",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0084",
        "epdm": "PA0154",
        "viton": "PA0035",
        "extraAbrasiveNeoprene": "PA0084",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0035",
        "PA0084",
        "PA0154"
      ],
      "gylon": false,
      "page": 17
    },
    {
      "id": "garlock-one-up-order-110",
      "pump": "WARREN RUPP",
      "section": "E Series Model",
      "group": "7",
      "model_code": "",
      "model": "EB2M, EB2MB, MEB2M, EB2A, EB2SA, EB2SM, EB3SM, EB3SA, EB50-M",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "PA0085",
        "epdm": "PA0191",
        "viton": "PA0038",
        "extraAbrasiveNeoprene": "PA0054",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0038",
        "PA0054",
        "PA0085",
        "PA0191"
      ],
      "gylon": false,
      "page": 17
    },
    {
      "id": "garlock-one-up-order-111",
      "pump": "WARREN RUPP",
      "section": "E Series Model",
      "group": "9",
      "model_code": "",
      "model": "EB3M, EB4M, EB80-M",
      "outlet": "3” (76.2 mm)",
      "backings": {
        "neoprene": "PA0047",
        "epdm": "PA0194",
        "viton": "PA0055",
        "extraAbrasiveNeoprene": "PA0047",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0047",
        "PA0055",
        "PA0194"
      ],
      "gylon": false,
      "page": 17
    },
    {
      "id": "garlock-one-up-order-112",
      "pump": "WARREN RUPP",
      "section": "P Series Model",
      "group": "*",
      "model_code": "",
      "model": "PB1/4A",
      "outlet": ".5” (12.7 mm)",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [],
      "gylon": false,
      "page": 17
    },
    {
      "id": "garlock-one-up-order-113",
      "pump": "WARREN RUPP",
      "section": "P Series Model",
      "group": "1",
      "model_code": "",
      "model": "PB1/2A",
      "outlet": ".5” (12.7 mm)",
      "backings": {
        "neoprene": "PA0088",
        "epdm": "Call Garlock",
        "viton": "PA0034",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0034",
        "PA0088"
      ],
      "gylon": false,
      "page": 17
    },
    {
      "id": "garlock-one-up-order-114",
      "pump": "WARREN RUPP",
      "section": "P Series Model",
      "group": "1",
      "model_code": "",
      "model": "PB3/4A",
      "outlet": ".75” (19.1 mm)",
      "backings": {
        "neoprene": "PA0088",
        "epdm": "Call Garlock",
        "viton": "PA0034",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0034",
        "PA0088"
      ],
      "gylon": false,
      "page": 17
    },
    {
      "id": "garlock-one-up-order-115",
      "pump": "WARREN RUPP",
      "section": "P Series Model",
      "group": "3",
      "model_code": "",
      "model": "PB1A",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0089",
        "epdm": "PA0189",
        "viton": "PA0036",
        "extraAbrasiveNeoprene": "PA0190",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0036",
        "PA0089",
        "PA0189",
        "PA0190"
      ],
      "gylon": false,
      "page": 17
    },
    {
      "id": "garlock-one-up-order-116",
      "pump": "WARREN RUPP",
      "section": "P Series Model",
      "group": "6",
      "model_code": "",
      "model": "PB1-1/2A, PB2A",
      "outlet": "1.5” (32 mm)",
      "backings": {
        "neoprene": "PA0090",
        "epdm": "PA0136",
        "viton": "PA0037",
        "extraAbrasiveNeoprene": "PA0137",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0037",
        "PA0090",
        "PA0136",
        "PA0137"
      ],
      "gylon": false,
      "page": 17
    },
    {
      "id": "garlock-one-up-order-117",
      "pump": "WARREN RUPP",
      "section": "S & E Flap Valve Series Model",
      "group": "2",
      "model_code": "",
      "model": "SA1A, SA25-A",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0084",
        "epdm": "PA0154",
        "viton": "PA0035",
        "extraAbrasiveNeoprene": "PA0084",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0035",
        "PA0084",
        "PA0154"
      ],
      "gylon": false,
      "page": 17
    },
    {
      "id": "garlock-one-up-order-118",
      "pump": "WARREN RUPP",
      "section": "S & E Flap Valve Series Model",
      "group": "7",
      "model_code": "",
      "model": "SA2A, EA2A, MSA2-A, MSA2-B",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "PA0085",
        "epdm": "PA0191",
        "viton": "PA0038",
        "extraAbrasiveNeoprene": "PA0054",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0038",
        "PA0054",
        "PA0085",
        "PA0191"
      ],
      "gylon": false,
      "page": 17
    },
    {
      "id": "garlock-one-up-order-119",
      "pump": "WARREN RUPP",
      "section": "S & E Flap Valve Series Model",
      "group": "*",
      "model_code": "",
      "model": "SA3A, SA4A",
      "outlet": "4” (102 mm)",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [],
      "gylon": false,
      "page": 17
    },
    {
      "id": "garlock-one-up-order-120",
      "pump": "WARREN RUPP",
      "section": "S & E Flap Valve Series Model",
      "group": "9",
      "model_code": "",
      "model": "SA3M, SA4M",
      "outlet": "4” (102 mm)",
      "backings": {
        "neoprene": "PA0047",
        "epdm": "PA0194",
        "viton": "PA0055",
        "extraAbrasiveNeoprene": "PA0047",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0047",
        "PA0055",
        "PA0194"
      ],
      "gylon": false,
      "page": 17
    },
    {
      "id": "garlock-one-up-order-121",
      "pump": "WARREN RUPP",
      "section": "PHOENIX SERIES MODEL",
      "group": "8",
      "model_code": "",
      "model": "EH2M, EH2A, SH2M, SH2A",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "PA0130",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0130"
      ],
      "gylon": false,
      "page": 18
    },
    {
      "id": "garlock-one-up-order-122",
      "pump": "WARREN RUPP",
      "section": "HYDRAULIC SERIES MODEL",
      "group": "6",
      "model_code": "",
      "model": "SB1-1/2H",
      "outlet": "1.5” (32 mm)",
      "backings": {
        "neoprene": "PA0090",
        "epdm": "PA0136",
        "viton": "PA0037",
        "extraAbrasiveNeoprene": "PA0137",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0037",
        "PA0090",
        "PA0136",
        "PA0137"
      ],
      "gylon": false,
      "page": 18
    },
    {
      "id": "garlock-one-up-order-123",
      "pump": "WARREN RUPP",
      "section": "MODEL (4 Diaphragms",
      "group": "12",
      "model_code": "",
      "model": "ET1A, ET1M",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0084 & **",
        "epdm": "PA0154 & **",
        "viton": "PA0035 & **",
        "extraAbrasiveNeoprene": "PA0084 & **",
        "ptfe100PercentNoRubber": "** PA0131"
      },
      "part_numbers": [
        "PA0035",
        "PA0084",
        "PA0131",
        "PA0154"
      ],
      "gylon": false,
      "page": 18
    },
    {
      "id": "garlock-one-up-order-124",
      "pump": "WARREN RUPP",
      "section": "MODEL (4 Diaphragms",
      "group": "13",
      "model_code": "",
      "model": "ET1-1/2A",
      "outlet": "1.5” (32 mm)",
      "backings": {
        "neoprene": "PA0129 & **",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "** PA0132"
      },
      "part_numbers": [
        "PA0129",
        "PA0132"
      ],
      "gylon": false,
      "page": 18
    },
    {
      "id": "garlock-one-up-order-125",
      "pump": "WARREN RUPP",
      "section": "MODEL (4 Diaphragms",
      "group": "13",
      "model_code": "",
      "model": "ET1-1/2M",
      "outlet": "1.5” (32 mm)",
      "backings": {
        "neoprene": "PA0129 & **",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "** PA0132"
      },
      "part_numbers": [
        "PA0129",
        "PA0132"
      ],
      "gylon": false,
      "page": 18
    },
    {
      "id": "garlock-one-up-order-126",
      "pump": "WARREN RUPP",
      "section": "MODEL (4 Diaphragms",
      "group": "13",
      "model_code": "",
      "model": "ET1-1/2SM",
      "outlet": "1.5” (32 mm)",
      "backings": {
        "neoprene": "PA0084",
        "epdm": "PA0154 & PA0186",
        "viton": "PA0035 & PA0187",
        "extraAbrasiveNeoprene": "PA0084 & PA0188",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0035",
        "PA0084",
        "PA0154",
        "PA0186",
        "PA0187",
        "PA0188"
      ],
      "gylon": false,
      "page": 18
    },
    {
      "id": "garlock-one-up-order-127",
      "pump": "WARREN RUPP",
      "section": "MODEL (4 Diaphragms",
      "group": "16",
      "model_code": "",
      "model": "ET2M",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "PA0085 & PA0134",
        "epdm": "PA0191 & PA0128",
        "viton": "PA0038 & PA0192",
        "extraAbrasiveNeoprene": "PA0054 & PA0193",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0038",
        "PA0054",
        "PA0085",
        "PA0128",
        "PA0134",
        "PA0191",
        "PA0192",
        "PA0193"
      ],
      "gylon": false,
      "page": 18
    },
    {
      "id": "garlock-one-up-order-128",
      "pump": "WARREN RUPP",
      "section": "MODEL (4 Diaphragms",
      "group": "16",
      "model_code": "",
      "model": "ET3SM",
      "outlet": "TBD",
      "backings": {
        "neoprene": "PA0085 & PA0134",
        "epdm": "PA0191 & PA0128",
        "viton": "PA0038 & PA0192",
        "extraAbrasiveNeoprene": "PA0054 & PA0193",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0038",
        "PA0054",
        "PA0085",
        "PA0128",
        "PA0134",
        "PA0191",
        "PA0192",
        "PA0193"
      ],
      "gylon": false,
      "page": 18
    },
    {
      "id": "garlock-one-up-order-129",
      "pump": "WARREN RUPP",
      "section": "MODEL (4 Diaphragms",
      "group": "4",
      "model_code": "",
      "model": "ST1A, ST25-A",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0084 & **",
        "epdm": "PA0154 & **",
        "viton": "PA0035 & **",
        "extraAbrasiveNeoprene": "PA0084 & **",
        "ptfe100PercentNoRubber": "** PA0103"
      },
      "part_numbers": [
        "PA0035",
        "PA0084",
        "PA0103",
        "PA0154"
      ],
      "gylon": false,
      "page": 18
    },
    {
      "id": "garlock-one-up-order-130",
      "pump": "WARREN RUPP",
      "section": "MODEL (4 Diaphragms",
      "group": "13",
      "model_code": "",
      "model": "ST1-1/2A, ST40-A",
      "outlet": "1.5” (32 mm)",
      "backings": {
        "neoprene": "PA0129 & **",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock**",
        "ptfe100PercentNoRubber": "** PA0104"
      },
      "part_numbers": [
        "PA0104",
        "PA0129"
      ],
      "gylon": false,
      "page": 18
    },
    {
      "id": "garlock-one-up-order-131",
      "pump": "WARREN RUPP",
      "section": "NEW S SERIES PLASTIC MODEL",
      "group": "11",
      "model_code": "",
      "model": "S30",
      "outlet": "3” (76.2 mm)",
      "backings": {
        "neoprene": "PA0309",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "Garlock"
      },
      "part_numbers": [
        "PA0309"
      ],
      "gylon": false,
      "page": 18
    },
    {
      "id": "garlock-one-up-order-132",
      "pump": "WARREN RUPP",
      "section": "NEW S SERIES METALLIC MODELS",
      "group": "*",
      "model_code": "",
      "model": "E02",
      "outlet": ".25\" (6.4 mm)",
      "backings": {
        "neoprene": "N/A",
        "epdm": "N/A",
        "viton": "N/A",
        "extraAbrasiveNeoprene": "N/A",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [],
      "gylon": false,
      "page": 18
    },
    {
      "id": "garlock-one-up-order-133",
      "pump": "WARREN RUPP",
      "section": "NEW S SERIES METALLIC MODELS",
      "group": "*",
      "model_code": "",
      "model": "S05",
      "outlet": ".5\" (12.7 mm)",
      "backings": {
        "neoprene": "N/A",
        "epdm": "N/A",
        "viton": "N/A",
        "extraAbrasiveNeoprene": "N/A",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [],
      "gylon": false,
      "page": 18
    },
    {
      "id": "garlock-one-up-order-134",
      "pump": "WARREN RUPP",
      "section": "NEW S SERIES METALLIC MODELS",
      "group": "2",
      "model_code": "",
      "model": "S1F",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0084",
        "epdm": "PA0154",
        "viton": "PA0035",
        "extraAbrasiveNeoprene": "PA0084",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0035",
        "PA0084",
        "PA0154"
      ],
      "gylon": false,
      "page": 18
    },
    {
      "id": "garlock-one-up-order-135",
      "pump": "WARREN RUPP",
      "section": "NEW S SERIES METALLIC MODELS",
      "group": "5",
      "model_code": "",
      "model": "S15",
      "outlet": "1.5” (32 mm)",
      "backings": {
        "neoprene": "PA0283",
        "epdm": "PA0284",
        "viton": "PA0285",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0283",
        "PA0284",
        "PA0285"
      ],
      "gylon": false,
      "page": 18
    },
    {
      "id": "garlock-one-up-order-136",
      "pump": "WARREN RUPP",
      "section": "NEW S SERIES METALLIC MODELS",
      "group": "7",
      "model_code": "",
      "model": "S20",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "PA0085",
        "epdm": "PA0191",
        "viton": "PA0038",
        "extraAbrasiveNeoprene": "PA0054",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0038",
        "PA0054",
        "PA0085",
        "PA0191"
      ],
      "gylon": false,
      "page": 18
    },
    {
      "id": "garlock-one-up-order-137",
      "pump": "WARREN RUPP",
      "section": "NEW S SERIES METALLIC MODELS",
      "group": "9",
      "model_code": "",
      "model": "S30",
      "outlet": "3” (76.2 mm)",
      "backings": {
        "neoprene": "PA0047",
        "epdm": "PA0194",
        "viton": "PA0055",
        "extraAbrasiveNeoprene": "PA0047",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0047",
        "PA0055",
        "PA0194"
      ],
      "gylon": false,
      "page": 18
    },
    {
      "id": "garlock-one-up-order-138",
      "pump": "WARREN RUPP",
      "section": "USDA SERIES MODELS",
      "group": "2",
      "model_code": "",
      "model": "SSB1A",
      "outlet": "1\" (25 mm)",
      "backings": {
        "neoprene": "PA0084",
        "epdm": "PA0154",
        "viton": "PA0035",
        "extraAbrasiveNeoprene": "PA0084",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0035",
        "PA0084",
        "PA0154"
      ],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-139",
      "pump": "WARREN RUPP",
      "section": "USDA SERIES MODELS",
      "group": "2",
      "model_code": "",
      "model": "DSB1",
      "outlet": "1\" (25 mm)",
      "backings": {
        "neoprene": "PA0084",
        "epdm": "PA0154",
        "viton": "PA0035",
        "extraAbrasiveNeoprene": "PA0084",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0035",
        "PA0084",
        "PA0154"
      ],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-140",
      "pump": "WARREN RUPP",
      "section": "USDA SERIES MODELS",
      "group": "14",
      "model_code": "",
      "model": "SSB2A",
      "outlet": "2\" (51 mm)",
      "backings": {
        "neoprene": "PA0129",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0129"
      ],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-141",
      "pump": "WARREN RUPP",
      "section": "USDA SERIES MODELS",
      "group": "12",
      "model_code": "",
      "model": "SET1A (4 diaphragms)",
      "outlet": "1\" (25 mm)",
      "backings": {
        "neoprene": "PA0084 & **",
        "epdm": "PA0154 & **",
        "viton": "PA0035 & **",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "** PA0131 Outer Diaphragm"
      },
      "part_numbers": [
        "PA0035",
        "PA0084",
        "PA0131",
        "PA0154"
      ],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-142",
      "pump": "WARREN RUPP",
      "section": "USDA SERIES MODELS",
      "group": "*",
      "model_code": "",
      "model": "SSA2A",
      "outlet": "2.5\" (64 mm)",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-143",
      "pump": "WARREN RUPP",
      "section": "USDA SERIES MODELS",
      "group": "14",
      "model_code": "",
      "model": "SET2M, SET2A (4 diaphragms)",
      "outlet": "2.5\" (64 mm)",
      "backings": {
        "neoprene": "PA0129 & **",
        "epdm": "PA0227 & **",
        "viton": "PA0226 & **",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "** PA0132 Outer Diaphragm"
      },
      "part_numbers": [
        "PA0129",
        "PA0132",
        "PA0226",
        "PA0227"
      ],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-144",
      "pump": "WARREN RUPP",
      "section": "WASTE WATER SERIES MODELS",
      "group": "*",
      "model_code": "",
      "model": "W09-2 Type 1",
      "outlet": "2\" (51 mm)",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-145",
      "pump": "WARREN RUPP",
      "section": "WASTE WATER SERIES MODELS",
      "group": "*",
      "model_code": "",
      "model": "W09-3 Type 1",
      "outlet": "3\" (76.2 mm)",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-146",
      "pump": "WARREN RUPP",
      "section": "WASTE WATER SERIES MODELS",
      "group": "*",
      "model_code": "",
      "model": "W15-3 Type 1",
      "outlet": "3\" (76.2 mm)",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-147",
      "pump": "WARREN RUPP",
      "section": "WASTE WATER SERIES MODELS",
      "group": "*",
      "model_code": "",
      "model": "W15-4 Type 1",
      "outlet": "4\" (102mm)",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-148",
      "pump": "WARREN RUPP",
      "section": "SURGE SUPRESSORS SERIES MODELS",
      "group": "2",
      "model_code": "",
      "model": "TA1",
      "outlet": "1\" (25 mm)",
      "backings": {
        "neoprene": "PA0084",
        "epdm": "PA0154",
        "viton": "PA0035",
        "extraAbrasiveNeoprene": "PA0084",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0035",
        "PA0084",
        "PA0154"
      ],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-149",
      "pump": "WARREN RUPP",
      "section": "SURGE SUPRESSORS SERIES MODELS",
      "group": "2",
      "model_code": "",
      "model": "TD1-1/2",
      "outlet": "1\" (25 mm)",
      "backings": {
        "neoprene": "PA0084",
        "epdm": "PA0154",
        "viton": "PA0035",
        "extraAbrasiveNeoprene": "PA0084",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0035",
        "PA0084",
        "PA0154"
      ],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-150",
      "pump": "WARREN RUPP",
      "section": "SURGE SUPRESSORS SERIES MODELS",
      "group": "6",
      "model_code": "",
      "model": "TA2",
      "outlet": "1.5\" (32 mm) & 2\" (51 mm)",
      "backings": {
        "neoprene": "PA0090",
        "epdm": "PA0136",
        "viton": "PA0037",
        "extraAbrasiveNeoprene": "PA0137",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0037",
        "PA0090",
        "PA0136",
        "PA0137"
      ],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-151",
      "pump": "WARREN RUPP",
      "section": "SURGE SUPRESSORS SERIES MODELS",
      "group": "9",
      "model_code": "",
      "model": "TA3",
      "outlet": "3\" (76.2 mm)",
      "backings": {
        "neoprene": "PA0047",
        "epdm": "PA0194",
        "viton": "PA0055",
        "extraAbrasiveNeoprene": "PA0195",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0047",
        "PA0055",
        "PA0194",
        "PA0195"
      ],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-152",
      "pump": "WARREN RUPP",
      "section": "SURGE SUPRESSORS SERIES MODELS",
      "group": "*",
      "model_code": "",
      "model": "D2AE",
      "outlet": "TBD",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-153",
      "pump": "WARREN RUPP",
      "section": "SURGE SUPRESSORS SERIES MODELS",
      "group": "1",
      "model_code": "",
      "model": "DA1/2, DA3/4",
      "outlet": "TBD",
      "backings": {
        "neoprene": "PA0088",
        "epdm": "Call Garlock",
        "viton": "PA0034",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0034",
        "PA0088"
      ],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-154",
      "pump": "WARREN RUPP",
      "section": "SURGE SUPRESSORS SERIES MODELS",
      "group": "*",
      "model_code": "",
      "model": "DA05, DA07, DA10 (NEW)",
      "outlet": "TBD",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-155",
      "pump": "WARREN RUPP",
      "section": "MINE/CONSTRUCTION DUTY MODEL",
      "group": "2",
      "model_code": "",
      "model": "MSB1, MSF1, MSB25",
      "outlet": "1\" (25 mm)",
      "backings": {
        "neoprene": "PA0084",
        "epdm": "PA0154",
        "viton": "PA0035",
        "extraAbrasiveNeoprene": "PA0084",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0035",
        "PA0084",
        "PA0154"
      ],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-156",
      "pump": "WARREN RUPP",
      "section": "MINE/CONSTRUCTION DUTY MODEL",
      "group": "6",
      "model_code": "",
      "model": "MSB 1 1/2",
      "outlet": "1.25\" (31.8 mm)",
      "backings": {
        "neoprene": "PA0090",
        "epdm": "PA0136",
        "viton": "PA0037",
        "extraAbrasiveNeoprene": "PA0137",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0037",
        "PA0090",
        "PA0136",
        "PA0137"
      ],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-157",
      "pump": "WARREN RUPP",
      "section": "MINE/CONSTRUCTION DUTY MODEL",
      "group": "7",
      "model_code": "",
      "model": "MSB 2",
      "outlet": "2\" (51 mm)",
      "backings": {
        "neoprene": "PA0085",
        "epdm": "PA0191",
        "viton": "PA0038",
        "extraAbrasiveNeoprene": "PA0054",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0038",
        "PA0054",
        "PA0085",
        "PA0191"
      ],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-158",
      "pump": "WARREN RUPP",
      "section": "MINE/CONSTRUCTION DUTY MODEL",
      "group": "10",
      "model_code": "",
      "model": "MSB 3",
      "outlet": "3\" (76.2 mm)",
      "backings": {
        "neoprene": "PA0048",
        "epdm": "PA0196",
        "viton": "PA0056",
        "extraAbrasiveNeoprene": "PA0048",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0048",
        "PA0056",
        "PA0196"
      ],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-159",
      "pump": "WARREN RUPP",
      "section": "HEAVY DUTY (BALL)",
      "group": "6",
      "model_code": "",
      "model": "HDBI - 1/2, HDB 40",
      "outlet": "1.5” (32 mm)",
      "backings": {
        "neoprene": "PA0090",
        "epdm": "PA0136",
        "viton": "PA0037",
        "extraAbrasiveNeoprene": "PA0137",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0037",
        "PA0090",
        "PA0136",
        "PA0137"
      ],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-160",
      "pump": "WARREN RUPP",
      "section": "HEAVY DUTY (BALL)",
      "group": "7",
      "model_code": "",
      "model": "HDB 2",
      "outlet": "2” (51mm)",
      "backings": {
        "neoprene": "PA0085",
        "epdm": "PA0191",
        "viton": "PA0038",
        "extraAbrasiveNeoprene": "PA0054",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0038",
        "PA0054",
        "PA0085",
        "PA0191"
      ],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-161",
      "pump": "WARREN RUPP",
      "section": "HEAVY DUTY (BALL)",
      "group": "10",
      "model_code": "",
      "model": "HDB 3, HDB 4",
      "outlet": "3” (76.2mm)",
      "backings": {
        "neoprene": "PA0048",
        "epdm": "PA0196",
        "viton": "PA0056",
        "extraAbrasiveNeoprene": "PA0048",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0048",
        "PA0056",
        "PA0196"
      ],
      "gylon": false,
      "page": 19
    },
    {
      "id": "garlock-one-up-order-162",
      "pump": "WILDEN",
      "section": "",
      "group": "1",
      "model_code": "",
      "model": "A.025, P.025",
      "outlet": ".25” (6.4 mm)",
      "backings": {
        "neoprene": "Call Garlock",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [],
      "gylon": false,
      "page": 21
    },
    {
      "id": "garlock-one-up-order-163",
      "pump": "WILDEN",
      "section": "",
      "group": "2",
      "model_code": "",
      "model": "M1, A1, P1, P.050, T1, PX1, A100P, P100",
      "outlet": ".5” (12.7 mm)",
      "backings": {
        "neoprene": "PA0081",
        "epdm": "PA0199 / GY0199",
        "viton": "PA0031",
        "extraAbrasiveNeoprene": "PA0235",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0199",
        "PA0031",
        "PA0081",
        "PA0199",
        "PA0235"
      ],
      "gylon": true,
      "page": 21
    },
    {
      "id": "garlock-one-up-order-164",
      "pump": "WILDEN",
      "section": "",
      "group": "3",
      "model_code": "",
      "model": "M2, A2, P2, P2R, T2, T2R, PX200, P200, A200P, XPX200",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0077",
        "epdm": "PA0092 / GY0092",
        "viton": "PA0032",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0092",
        "PA0032",
        "PA0077",
        "PA0092"
      ],
      "gylon": true,
      "page": 21
    },
    {
      "id": "garlock-one-up-order-165",
      "pump": "WILDEN",
      "section": "",
      "group": "4",
      "model_code": "",
      "model": "M4, A4, P4, T4, W4, All PX4's, All P400's, PV400, PV420, PX400, PX430, XPX400",
      "outlet": "1.5” (38 mm)",
      "backings": {
        "neoprene": "PA0078",
        "epdm": "PA0045 / GY0045",
        "viton": "PA0083",
        "extraAbrasiveNeoprene": "PA0014",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0045",
        "PA0014",
        "PA0045",
        "PA0078",
        "PA0083"
      ],
      "gylon": true,
      "page": 21
    },
    {
      "id": "garlock-one-up-order-166",
      "pump": "WILDEN",
      "section": "",
      "group": "5",
      "model_code": "",
      "model": "M8, A8, P8, T8, W8, PX8, PX8 SANIFLO, All P800's, PV800, PX800, PX820, PX830, XPX800",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "PA0075 / PA0221*",
        "epdm": "PA0044 / GY0044",
        "viton": "PA0094",
        "extraAbrasiveNeoprene": "PA0015",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0044",
        "PA0015",
        "PA0044",
        "PA0075",
        "PA0094",
        "PA0221"
      ],
      "gylon": true,
      "page": 21
    },
    {
      "id": "garlock-one-up-order-167",
      "pump": "WILDEN",
      "section": "",
      "group": "6",
      "model_code": "",
      "model": "HP250, H800",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "PA0315**",
        "epdm": "PA0040",
        "viton": "PA0068",
        "extraAbrasiveNeoprene": "PA0140",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "PA0040",
        "PA0068",
        "PA0140",
        "PA0315"
      ],
      "gylon": false,
      "page": 21
    },
    {
      "id": "garlock-one-up-order-168",
      "pump": "WILDEN",
      "section": "",
      "group": "7",
      "model_code": "",
      "model": "M15, A15, P15, T15, W15, PX15, PX15 SANIFLO, PX1500, PV15, PZ1520, PX1530, XPX1500",
      "outlet": "3” (76 mm)",
      "backings": {
        "neoprene": "PA0087",
        "epdm": "PA0091 / GY0091",
        "viton": "PA0033",
        "extraAbrasiveNeoprene": "PA0046",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0091",
        "PA0033",
        "PA0046",
        "PA0087",
        "PA0091"
      ],
      "gylon": true,
      "page": 21
    },
    {
      "id": "garlock-one-up-order-169",
      "pump": "WILDEN",
      "section": "MODEL PUMP (UNITEC SERIES) OUTLET",
      "group": "8",
      "model_code": "",
      "model": "UA.038, UX.050",
      "outlet": ".38\" (10m mm) & .5\" (13 mm)",
      "backings": {
        "neoprene": "PA0110",
        "epdm": "PA0147 / GY0147",
        "viton": "PA0009",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0147",
        "PA0009",
        "PA0110",
        "PA0147"
      ],
      "gylon": true,
      "page": 21
    },
    {
      "id": "garlock-one-up-order-170",
      "pump": "WILDEN",
      "section": "MODEL PUMP (UNITEC SERIES) OUTLET",
      "group": "9",
      "model_code": "",
      "model": "UA.050, UH.050, UH.075",
      "outlet": ".5\" (13 mm) & .75\" (19 mm)",
      "backings": {
        "neoprene": "PA0109",
        "epdm": "PA0148 / GY0148",
        "viton": "PA0008",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0148",
        "PA0008",
        "PA0109",
        "PA0148"
      ],
      "gylon": true,
      "page": 21
    },
    {
      "id": "garlock-one-up-order-171",
      "pump": "WILDEN",
      "section": "MODEL PUMP (UNITEC SERIES) OUTLET",
      "group": "10",
      "model_code": "",
      "model": "UH2, UA2, UX3",
      "outlet": "1\" (25 mm) & 1.25\" (32 mm)",
      "backings": {
        "neoprene": "PA0101",
        "epdm": "PA0149 / GY0149",
        "viton": "PA0107",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0149",
        "PA0101",
        "PA0107",
        "PA0149"
      ],
      "gylon": true,
      "page": 21
    },
    {
      "id": "garlock-one-up-order-172",
      "pump": "WILDEN",
      "section": "MODEL PUMP (UNITEC SERIES) OUTLET",
      "group": "11",
      "model_code": "",
      "model": "UA4, UH4",
      "outlet": "1.5\" (38 mm)",
      "backings": {
        "neoprene": "PA0097",
        "epdm": "PA0150 / GY0150",
        "viton": "PA0108",
        "extraAbrasiveNeoprene": "PA0151",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0150",
        "PA0097",
        "PA0108",
        "PA0150",
        "PA0151"
      ],
      "gylon": true,
      "page": 21
    },
    {
      "id": "garlock-one-up-order-173",
      "pump": "WILDEN",
      "section": "MODEL PUMP (UNITEC SERIES) OUTLET",
      "group": "12",
      "model_code": "",
      "model": "UA8",
      "outlet": "2\" (51 mm)",
      "backings": {
        "neoprene": "PA0025",
        "epdm": "PA0127 / GY0127",
        "viton": "PA0117",
        "extraAbrasiveNeoprene": "PA0025",
        "ptfe100PercentNoRubber": null
      },
      "part_numbers": [
        "GY0127",
        "PA0025",
        "PA0117",
        "PA0127"
      ],
      "gylon": true,
      "page": 21
    },
    {
      "id": "garlock-one-up-order-174",
      "pump": "YAMADA",
      "section": "",
      "group": "1",
      "model_code": "",
      "model": "NDP-5",
      "outlet": ".25” (6.4 mm)",
      "backings": {
        "neoprene": "PA0016",
        "epdm": "PA0201",
        "viton": "PA0001",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "PA0123***"
      },
      "part_numbers": [
        "PA0001",
        "PA0016",
        "PA0123",
        "PA0201"
      ],
      "gylon": false,
      "page": 22
    },
    {
      "id": "garlock-one-up-order-175",
      "pump": "YAMADA",
      "section": "",
      "group": "9",
      "model_code": "",
      "model": "DP-5F",
      "outlet": ".25” (6.4 mm)",
      "backings": {
        "neoprene": "N/A",
        "epdm": "N/A",
        "viton": "N/A",
        "extraAbrasiveNeoprene": "N/A",
        "ptfe100PercentNoRubber": "PA0123"
      },
      "part_numbers": [
        "PA0123"
      ],
      "gylon": false,
      "page": 22
    },
    {
      "id": "garlock-one-up-order-176",
      "pump": "YAMADA",
      "section": "",
      "group": "2",
      "model_code": "",
      "model": "NDP-15 / DP-15",
      "outlet": ".38” (9.7 mm) / .5” (12.7 mm)",
      "backings": {
        "neoprene": "PA0059",
        "epdm": "PA0202",
        "viton": "PA0002",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "PA0124***"
      },
      "part_numbers": [
        "PA0002",
        "PA0059",
        "PA0124",
        "PA0202"
      ],
      "gylon": false,
      "page": 22
    },
    {
      "id": "garlock-one-up-order-177",
      "pump": "YAMADA",
      "section": "",
      "group": "10",
      "model_code": "",
      "model": "DP-10 DP-10F",
      "outlet": ".38” (9.7 mm)",
      "backings": {
        "neoprene": "N/A",
        "epdm": "N/A",
        "viton": "N/A",
        "extraAbrasiveNeoprene": "N/A",
        "ptfe100PercentNoRubber": "PA0124"
      },
      "part_numbers": [
        "PA0124"
      ],
      "gylon": false,
      "page": 22
    },
    {
      "id": "garlock-one-up-order-178",
      "pump": "YAMADA",
      "section": "",
      "group": "3",
      "model_code": "",
      "model": "NDP-20",
      "outlet": ".75” (19.1 mm)",
      "backings": {
        "neoprene": "PA0060",
        "epdm": "PA0203",
        "viton": "PA0003",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "PA0112***"
      },
      "part_numbers": [
        "PA0003",
        "PA0060",
        "PA0112",
        "PA0203"
      ],
      "gylon": false,
      "page": 22
    },
    {
      "id": "garlock-one-up-order-179",
      "pump": "YAMADA",
      "section": "",
      "group": "11",
      "model_code": "",
      "model": "DP-20F",
      "outlet": ".75” (19.1 mm)",
      "backings": {
        "neoprene": "N/A",
        "epdm": "N/A",
        "viton": "N/A",
        "extraAbrasiveNeoprene": "N/A",
        "ptfe100PercentNoRubber": "PA0112***"
      },
      "part_numbers": [
        "PA0112"
      ],
      "gylon": false,
      "page": 22
    },
    {
      "id": "garlock-one-up-order-180",
      "pump": "YAMADA",
      "section": "",
      "group": "4",
      "model_code": "",
      "model": "NDP-20-BST",
      "outlet": ".75” (19.1 mm)",
      "backings": {
        "neoprene": "PA0409",
        "epdm": "Call Garlock",
        "viton": "Call Garlock",
        "extraAbrasiveNeoprene": "Call Garlock",
        "ptfe100PercentNoRubber": "N/A"
      },
      "part_numbers": [
        "PA0409"
      ],
      "gylon": false,
      "page": 22
    },
    {
      "id": "garlock-one-up-order-181",
      "pump": "YAMADA",
      "section": "",
      "group": "5",
      "model_code": "",
      "model": "NDP-25",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "PA0061",
        "epdm": "PA0120 / GY0120",
        "viton": "PA0004",
        "extraAbrasiveNeoprene": "PA0204",
        "ptfe100PercentNoRubber": "PA0113***"
      },
      "part_numbers": [
        "GY0120",
        "PA0004",
        "PA0061",
        "PA0113",
        "PA0120",
        "PA0204"
      ],
      "gylon": true,
      "page": 22
    },
    {
      "id": "garlock-one-up-order-182",
      "pump": "YAMADA",
      "section": "",
      "group": "12",
      "model_code": "",
      "model": "DP-25F",
      "outlet": "1” (25 mm)",
      "backings": {
        "neoprene": "N/A",
        "epdm": "N/A",
        "viton": "N/A",
        "extraAbrasiveNeoprene": "N/A",
        "ptfe100PercentNoRubber": "PA0113"
      },
      "part_numbers": [
        "PA0113"
      ],
      "gylon": false,
      "page": 22
    },
    {
      "id": "garlock-one-up-order-183",
      "pump": "YAMADA",
      "section": "",
      "group": "6",
      "model_code": "",
      "model": "NDP-40",
      "outlet": "1.5” (32 mm)",
      "backings": {
        "neoprene": "PA0062",
        "epdm": "PA0205",
        "viton": "PA0005",
        "extraAbrasiveNeoprene": "PA0206",
        "ptfe100PercentNoRubber": "Call Garlock"
      },
      "part_numbers": [
        "PA0005",
        "PA0062",
        "PA0205",
        "PA0206"
      ],
      "gylon": false,
      "page": 22
    },
    {
      "id": "garlock-one-up-order-184",
      "pump": "YAMADA",
      "section": "",
      "group": "*",
      "model_code": "",
      "model": "DP-38, DP-38F",
      "outlet": "1.5” (32 mm)",
      "backings": {
        "neoprene": "N/A",
        "epdm": "N/A",
        "viton": "N/A",
        "extraAbrasiveNeoprene": "N/A",
        "ptfe100PercentNoRubber": "Call Garlock"
      },
      "part_numbers": [],
      "gylon": false,
      "page": 22
    },
    {
      "id": "garlock-one-up-order-185",
      "pump": "YAMADA",
      "section": "",
      "group": "7",
      "model_code": "",
      "model": "NDP-50, NDP-50FAN",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "PA0063 / PA0321**",
        "epdm": "PA0207",
        "viton": "PA0006",
        "extraAbrasiveNeoprene": "PA0063 / PA0321*",
        "ptfe100PercentNoRubber": "Call Garlock"
      },
      "part_numbers": [
        "PA0006",
        "PA0063",
        "PA0207",
        "PA0321"
      ],
      "gylon": false,
      "page": 22
    },
    {
      "id": "garlock-one-up-order-186",
      "pump": "YAMADA",
      "section": "",
      "group": "*",
      "model_code": "",
      "model": "DP-50",
      "outlet": "2” (51 mm)",
      "backings": {
        "neoprene": "N/A",
        "epdm": "N/A",
        "viton": "N/A",
        "extraAbrasiveNeoprene": "N/A",
        "ptfe100PercentNoRubber": "Call Garlock"
      },
      "part_numbers": [],
      "gylon": false,
      "page": 22
    },
    {
      "id": "garlock-one-up-order-187",
      "pump": "YAMADA",
      "section": "",
      "group": "8",
      "model_code": "",
      "model": "NDP-80",
      "outlet": "3” (76 mm)",
      "backings": {
        "neoprene": "PA0064",
        "epdm": "PA0209",
        "viton": "PA0102",
        "extraAbrasiveNeoprene": "PA0058",
        "ptfe100PercentNoRubber": "Call Garlock"
      },
      "part_numbers": [
        "PA0058",
        "PA0064",
        "PA0102",
        "PA0209"
      ],
      "gylon": false,
      "page": 22
    },
    {
      "id": "garlock-one-up-order-188",
      "pump": "YAMADA",
      "section": "",
      "group": "*",
      "model_code": "",
      "model": "DP-75",
      "outlet": "3” (76 mm)",
      "backings": {
        "neoprene": "N/A",
        "epdm": "N/A",
        "viton": "N/A",
        "extraAbrasiveNeoprene": "N/A",
        "ptfe100PercentNoRubber": "Call Garlock"
      },
      "part_numbers": [],
      "gylon": false,
      "page": 22
    }
  ],
  "dimension_rows": [
    {
      "pump": "ALMATEC",
      "group": "1",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLD CIRCLE DIAMETER",
        "# BOLT HOLES (OD)",
        "DIAMETER BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "1",
        "3.91” (99 mm)",
        "3.55” (90 mm)",
        "4",
        ".20” (5.1 mm)",
        "Male, M6 x 1mm",
        ".306” (7.77 mm)"
      ],
      "page": 5
    },
    {
      "pump": "ALMATEC",
      "group": "2",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLD CIRCLE DIAMETER",
        "# BOLT HOLES (OD)",
        "DIAMETER BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "2",
        "5.66” (144 mm)",
        "5.22” (133 mm)",
        "6",
        ".24” (6.1 mm)",
        "Female, M10 x 1.5mm",
        ".41” (10.41 mm)"
      ],
      "page": 5
    },
    {
      "pump": "ALMATEC",
      "group": "3",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLD CIRCLE DIAMETER",
        "# BOLT HOLES (OD)",
        "DIAMETER BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "3",
        "7.47” (190 mm)",
        "6.94” (176 mm)",
        "6",
        ".33” (8.4 mm)",
        "Female, M12 x 1.75mm",
        ".57” (14.47 mm)"
      ],
      "page": 5
    },
    {
      "pump": "ALMATEC",
      "group": "4",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLD CIRCLE DIAMETER",
        "# BOLT HOLES (OD)",
        "DIAMETER BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "4",
        "10.19” (259 mm)",
        "9.53” (242 mm)",
        "8",
        ".32” (8.1 mm)",
        "Female, M16 x 2mm",
        ".65” (16.51 mm)"
      ],
      "page": 5
    },
    {
      "pump": "ALMATEC",
      "group": "5",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLD CIRCLE DIAMETER",
        "# BOLT HOLES (OD)",
        "DIAMETER BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "5",
        "13.28” (337 mm)",
        "12.56” (319 mm)",
        "8",
        ".42” (10.7 mm)",
        "Female, M20 x 2.5mm",
        ".6” (15.24 mm)"
      ],
      "page": 5
    },
    {
      "pump": "ARO",
      "group": "1",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "1",
        "6.00” (152 mm)",
        "5.00” (127 mm)",
        "8",
        ".34” (8.6 mm)"
      ],
      "page": 6
    },
    {
      "pump": "ARO",
      "group": "2",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "2",
        "7.75” (197 mm)",
        "7.00” (178 mm)",
        "8",
        ".34” (8.6 mm)"
      ],
      "page": 6
    },
    {
      "pump": "ARO",
      "group": "3",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "3",
        "6.36” (162 mm)",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 6
    },
    {
      "pump": "ARO",
      "group": "4",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "4",
        "11.56” (294 mm)",
        "10.50” (267 mm)",
        "10",
        ".41” (10.4 mm)"
      ],
      "page": 6
    },
    {
      "pump": "ARO",
      "group": "5",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "5",
        "11.56” (294 mm)",
        "10.50” (267 mm)",
        "10",
        ".41” (10.4 mm)"
      ],
      "page": 6
    },
    {
      "pump": "ARO",
      "group": "6",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "6",
        "11.86” x 11.86” x 4” OCTAGON",
        "12.00” (305 mm)",
        "8",
        ".43” (10.9 mm)"
      ],
      "page": 6
    },
    {
      "pump": "ARO",
      "group": "7",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "7",
        "11” (280 mm)",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 6
    },
    {
      "pump": "ARO",
      "group": "8",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "8",
        "14.90” x 14.90” x 4” OCTAGON",
        "15.13” (384 mm)",
        "8",
        ".58” (14.7 mm)"
      ],
      "page": 6
    },
    {
      "pump": "ASHTON",
      "group": "1",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "DIAMETER OF CENTER HOLE"
      ],
      "values": [
        "1",
        "4.26\" (108 mm)",
        "BEAD",
        ".25\" (6.4 mm)"
      ],
      "page": 7
    },
    {
      "pump": "ASHTON",
      "group": "2",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "DIAMETER OF CENTER HOLE"
      ],
      "values": [
        "2",
        "5.03\" (128 mm)",
        "BEAD",
        ".25\" (6.4 mm)"
      ],
      "page": 7
    },
    {
      "pump": "ASHTON",
      "group": "3",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "DIAMETER OF CENTER HOLE"
      ],
      "values": [
        "3",
        "6.65\" (169 mm)",
        "BEAD",
        ".44\" (11.2 mm)"
      ],
      "page": 7
    },
    {
      "pump": "ASHTON",
      "group": "4",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "DIAMETER OF CENTER HOLE"
      ],
      "values": [
        "4",
        "8.85\" (225 mm)",
        "BEAD",
        ".5\" (12.7 mm)"
      ],
      "page": 7
    },
    {
      "pump": "ASHTON",
      "group": "5",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "DIAMETER OF CENTER HOLE"
      ],
      "values": [
        "5",
        "10.88\" (276 mm)",
        "BEAD",
        ".5\" (12.7 mm)"
      ],
      "page": 7
    },
    {
      "pump": "BLAGDON",
      "group": "1",
      "columns": [
        "GROUP",
        "SEALING DESIGN",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER BOLT HOLES"
      ],
      "values": [
        "1",
        "Flange & Bead",
        "9.00” (229 mm)",
        "8.2” (208 mm)",
        "8",
        ".38” (9.7 mm)"
      ],
      "page": 8
    },
    {
      "pump": "BLAGDON",
      "group": "2",
      "columns": [
        "GROUP",
        "SEALING DESIGN",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER BOLT HOLES"
      ],
      "values": [
        "2",
        "Flange",
        "8.88” (226 mm)",
        "8.2” (208 mm)",
        "8",
        ".38” (9.7 mm)"
      ],
      "page": 8
    },
    {
      "pump": "BLAGDON",
      "group": "3",
      "columns": [
        "GROUP",
        "SEALING DESIGN",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER BOLT HOLES"
      ],
      "values": [
        "3",
        "Flange & Bead",
        "12.40” (315 mm)",
        "11.66” (296 mm)",
        "12",
        ".45” (11.4 mm)"
      ],
      "page": 8
    },
    {
      "pump": "DELLMECO",
      "group": "1",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/ DEPTH"
      ],
      "values": [
        "1",
        "3.91” (99 mm)",
        "3.55” (90 mm)",
        "4",
        ".20” (5.1 mm)",
        "Male, M6 x 1 mm",
        ".306” (7.77 mm)"
      ],
      "page": 9
    },
    {
      "pump": "DELLMECO",
      "group": "2",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/ DEPTH"
      ],
      "values": [
        "2",
        "5.66” (144 mm)",
        "5.22” (133 mm)",
        "6",
        ".24” (6.1 mm)",
        "Female, M10 x 1.5 mm",
        ".41” (10.41 mm)"
      ],
      "page": 9
    },
    {
      "pump": "DELLMECO",
      "group": "3",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/ DEPTH"
      ],
      "values": [
        "3",
        "7.47” (190 mm)",
        "6.94” (176 mm)",
        "6",
        ".33” (8.4 mm)",
        "Female, M12 x 1.75 mm",
        ".57” (14.47 mm)"
      ],
      "page": 9
    },
    {
      "pump": "DELLMECO",
      "group": "4",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/ DEPTH"
      ],
      "values": [
        "4",
        "10.19” (259 mm)",
        "9.53” (242 mm)",
        "8",
        ".32” (8.1 mm)",
        "Female, M16 x 2 mm",
        ".65” (16.51 mm)"
      ],
      "page": 9
    },
    {
      "pump": "DELLMECO",
      "group": "5",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/ DEPTH"
      ],
      "values": [
        "5",
        "13.28” (337 mm)",
        "12.56” (319 mm)",
        "8",
        ".42” (10.7 mm)",
        "Female, M20 x 2.5 mm",
        ".6” (15.24 mm"
      ],
      "page": 9
    },
    {
      "pump": "DEPA",
      "group": "1",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "INNER BOLT CIRCLE DIAMETER",
        "CENTER BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "1",
        "5.09” (129 mm)",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 10
    },
    {
      "pump": "DEPA",
      "group": "2",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "INNER BOLT CIRCLE DIAMETER",
        "CENTER BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "2",
        "7.03” (179 mm)",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 10
    },
    {
      "pump": "DEPA",
      "group": "3",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "INNER BOLT CIRCLE DIAMETER",
        "CENTER BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "3",
        "8.64” (219 mm)",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 10
    },
    {
      "pump": "DEPA",
      "group": "4",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "INNER BOLT CIRCLE DIAMETER",
        "CENTER BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "4",
        "11.76” (299 mm)",
        "5.10” (130 mm)",
        "6",
        ".63” (16 mm)"
      ],
      "page": 10
    },
    {
      "pump": "DEPA",
      "group": "5",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "INNER BOLT CIRCLE DIAMETER",
        "CENTER BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "5",
        "14.49” (368 mm)",
        "6.9” (175 mm)",
        "6",
        "1.02” (26 mm)"
      ],
      "page": 10
    },
    {
      "pump": "FLOTRONIC",
      "group": "1",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "INSERT INTERNAL DIAMETER",
        "INTERNAL THREAD"
      ],
      "values": [
        "1",
        "9.56” (243 mm)",
        "1.4” (36 mm)",
        "M-39 x 2 mm"
      ],
      "page": 11
    },
    {
      "pump": "FLOTRONIC",
      "group": "2",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "INSERT INTERNAL DIAMETER",
        "INTERNAL THREAD"
      ],
      "values": [
        "2",
        "9.56” (243 mm)",
        "1.6” (41 mm)",
        "M-22 x 2 mm"
      ],
      "page": 11
    },
    {
      "pump": "FLOTRONIC",
      "group": "3",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "INSERT INTERNAL DIAMETER",
        "INTERNAL THREAD"
      ],
      "values": [
        "3",
        "14.7” (373 mm)",
        "2.2” (56 mm)",
        "2.25 – 14UNS"
      ],
      "page": 11
    },
    {
      "pump": "FLUX",
      "group": "1",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "1",
        "6.00\" (152 mm)",
        "5.00\" (127 mm)",
        "8",
        ".34\" (8.64 mm)"
      ],
      "page": 12
    },
    {
      "pump": "FLUX",
      "group": "2",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "2",
        "7.75\" (197 mm)",
        "7.00\" (178 mm)",
        "8",
        ".34\" (8.64 mm)"
      ],
      "page": 12
    },
    {
      "pump": "FLUX",
      "group": "3",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "3",
        "11.56\" (293.62 mm)",
        "10.50\" (267 mm)",
        "10",
        ".41\" (10.41 mm)"
      ],
      "page": 12
    },
    {
      "pump": "GRACO",
      "group": "1",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "1",
        "4.3” (109 mm)",
        "FLANGED",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 13
    },
    {
      "pump": "GRACO",
      "group": "2",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "2",
        "5.0” (127 mm)",
        "BEAD",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 13
    },
    {
      "pump": "GRACO",
      "group": "3",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "3",
        "8.9” (226 mm)",
        "FLANGED/BOLT",
        "8.2” (208 mm)",
        "8",
        ".38” (9.7 mm)"
      ],
      "page": 13
    },
    {
      "pump": "GRACO",
      "group": "4",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "4",
        "6.7” (170 mm)",
        "BEAD",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 13
    },
    {
      "pump": "GRACO",
      "group": "5",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "5",
        "8.9” (226 mm)",
        "BEAD",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 13
    },
    {
      "pump": "GRACO",
      "group": "6",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "6",
        "10.9” (277 mm)",
        "BEAD",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 13
    },
    {
      "pump": "TAPFLO",
      "group": "1",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/ DEPTH"
      ],
      "values": [
        "1",
        "3.91” (99 mm)",
        "3.55” (90 mm)",
        "4",
        ".20” (5.1 mm)",
        "Male, M6 x 1 mm",
        ".306” (7.77 mm)"
      ],
      "page": 14
    },
    {
      "pump": "TAPFLO",
      "group": "2",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/ DEPTH"
      ],
      "values": [
        "2",
        "5.66” (144 mm)",
        "5.22” (133 mm)",
        "6",
        ".24” (6.1 mm)",
        "Female, M10 x 1.5 mm",
        ".41” (10.41 mm)"
      ],
      "page": 14
    },
    {
      "pump": "TAPFLO",
      "group": "3",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/ DEPTH"
      ],
      "values": [
        "3",
        "7.47” (190 mm)",
        "6.94” (176 mm)",
        "6",
        ".33” (8.4 mm)",
        "Female, M12 x 1.75 mm",
        ".57” (14.47 mm)"
      ],
      "page": 14
    },
    {
      "pump": "TAPFLO",
      "group": "4",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/ DEPTH"
      ],
      "values": [
        "4",
        "10.19” (259 mm)",
        "9.53” (242 mm)",
        "8",
        ".32” (8.1 mm)",
        "Female, M16 x 2 mm",
        ".65” (16.51 mm)"
      ],
      "page": 14
    },
    {
      "pump": "TAPFLO",
      "group": "5",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/ DEPTH"
      ],
      "values": [
        "5",
        "13.28” (337 mm)",
        "12.56” (319 mm)",
        "8",
        ".42” (10.7 mm)",
        "Female, M20 x 2.5 mm",
        ".6” (15.24 mm)"
      ],
      "page": 14
    },
    {
      "pump": "VERDER",
      "group": "1",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "1",
        "4.26\" (108 mm)",
        "Bead",
        "N/A",
        "N/A",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 15
    },
    {
      "pump": "VERDER",
      "group": "2",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "2",
        "5.03\" (128 mm)",
        "Bead",
        "N/A",
        "N/A",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 15
    },
    {
      "pump": "VERDER",
      "group": "3",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "3",
        "5.03\" (128 mm)",
        "Bead",
        "N/A",
        "N/A",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 15
    },
    {
      "pump": "VERDER",
      "group": "4",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "4",
        "6.65\" (169 mm)",
        "Bead",
        "N/A",
        "N/A",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 15
    },
    {
      "pump": "VERDER",
      "group": "5",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "5",
        "8.85\" (225 mm)",
        "Bead",
        "N/A",
        "N/A",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 15
    },
    {
      "pump": "VERDER",
      "group": "6",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "6",
        "10.88\" (276 mm)",
        "Bead",
        "N/A",
        "N/A",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 15
    },
    {
      "pump": "VERDER",
      "group": "7",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "7",
        "3.91” (99 mm)",
        "FLANGE/BOLT",
        "3.55” (90 mm)",
        "4",
        ".20” (5.1 mm)",
        "Male, M6 x 1 mm",
        ".306” (7.77 mm)"
      ],
      "page": 15
    },
    {
      "pump": "VERDER",
      "group": "8",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "8",
        "5.66” (144 mm)",
        "FLANGE/BOLT",
        "5.22” (133 mm)",
        "6",
        ".24” (6.1 mm)",
        "Female, M10 x 1.5 mm",
        ".41” (10.41 mm)"
      ],
      "page": 15
    },
    {
      "pump": "VERDER",
      "group": "9",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "9",
        "7.47” (190 mm)",
        "FLANGE/BOLT",
        "6.94” (176 mm)",
        "6",
        ".33” (8.4 mm)",
        "Female, M12 x 1.75 mm",
        ".57” (14.47 mm)"
      ],
      "page": 15
    },
    {
      "pump": "VERDER",
      "group": "10",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "10",
        "9.53” (242 mm)",
        "FLANGE/BOLT",
        "9.53” (242 mm)",
        "8",
        ".32” (8.1 mm)",
        "Female, M16 x 2 mm",
        ".65” (16.51 mm)"
      ],
      "page": 15
    },
    {
      "pump": "VERDER",
      "group": "11",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "11",
        "12.56” (319 mm)",
        "FLANGE/BOLT",
        "12.56” (319 mm)",
        "8",
        ".42” (10.7 mm)",
        "Female, M20 x 2.5 mm",
        ".6” (15.24 mm)"
      ],
      "page": 15
    },
    {
      "pump": "VERSAMATIC",
      "group": "1",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "1",
        "4.9” (124 mm)",
        "BEAD",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 16
    },
    {
      "pump": "VERSAMATIC",
      "group": "2",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "2",
        "8.1” (206 mm)",
        "FLANGE/BOLT",
        "7.0” (178 mm)",
        "8",
        ".34” (8.6 mm)"
      ],
      "page": 16
    },
    {
      "pump": "VERSAMATIC",
      "group": "3",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "3",
        "8.6” (219 mm)",
        "BEAD",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 16
    },
    {
      "pump": "VERSAMATIC",
      "group": "4",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "4",
        "11.4” (290 mm)",
        "BEAD",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 16
    },
    {
      "pump": "VERSAMATIC",
      "group": "5",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "5",
        "12.0” (305 mm)",
        "FLANGE/BOLT",
        "11.0” (279 mm)",
        "10",
        ".34” (8.6 mm)"
      ],
      "page": 16
    },
    {
      "pump": "VERSAMATIC",
      "group": "6",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "6",
        "11.4” (290 mm)",
        "BEAD",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 16
    },
    {
      "pump": "VERSAMATIC",
      "group": "7",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "7",
        "14.4” (366 mm)",
        "BEAD",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 16
    },
    {
      "pump": "WARREN RUPP",
      "group": "1",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "1",
        "4.7\" (119 mm)",
        "BEAD",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 20
    },
    {
      "pump": "WARREN RUPP",
      "group": "2",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "2",
        "7.8\" (198 mm)",
        "FLANGE/BOLT",
        "7.0\" (178 mm)",
        "8",
        ".34\" (8.6 mm)"
      ],
      "page": 20
    },
    {
      "pump": "WARREN RUPP",
      "group": "3",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "3",
        "8.0\" (203 mm)",
        "BEAD",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 20
    },
    {
      "pump": "WARREN RUPP",
      "group": "4",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "4",
        "10.4\" (264 mm)",
        "FLANGE/BOLT",
        "9.5\" (241 mm)",
        "8",
        ".31\" (7.9 mm)"
      ],
      "page": 20
    },
    {
      "pump": "WARREN RUPP",
      "group": "5",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "5",
        "11\" (279 mm)",
        "FLANGE/BOLT",
        "10\" (254 mm)",
        "8",
        ".5\" (12.7 mm)"
      ],
      "page": 20
    },
    {
      "pump": "WARREN RUPP",
      "group": "6",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "6",
        "10\" (254 mm)",
        "BEAD",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 20
    },
    {
      "pump": "WARREN RUPP",
      "group": "7",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "7",
        "11.3\" (287 mm)",
        "FLANGE/BOLT",
        "10.5\" (267 mm)",
        "8",
        ".5\" (12.7 mm)"
      ],
      "page": 20
    },
    {
      "pump": "WARREN RUPP",
      "group": "8",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "8",
        "9.75\" (248 mm)",
        "BEAD",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 20
    },
    {
      "pump": "WARREN RUPP",
      "group": "9",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "9",
        "15.5\" (394 mm)",
        "FLANGE/BOLT",
        "14.6\" (371 mm)",
        "8",
        ".75\" (19.1 mm)"
      ],
      "page": 20
    },
    {
      "pump": "WARREN RUPP",
      "group": "10",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "10",
        "15.5\" (394 mm)",
        "FLANGE/BOLT",
        "14.6\" (371 mm)",
        "12",
        ".75\" (19.1 mm)"
      ],
      "page": 20
    },
    {
      "pump": "WARREN RUPP",
      "group": "11",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "11",
        "15.5\" (394 mm)",
        "FLANGE/BOLT",
        "14.6\" (371 mm)",
        "10",
        ".56\" (14.2 mm)"
      ],
      "page": 20
    },
    {
      "pump": "WARREN RUPP",
      "group": "12",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "12",
        "7.8\" (198 mm)",
        "FLANGE/BOLT",
        "7.0\" (178 mm)",
        "8",
        ".34\" (8.6 mm)"
      ],
      "page": 20
    },
    {
      "pump": "WARREN RUPP",
      "group": "13",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "13",
        "13.3\" (338 mm)",
        "FLANGE/BOLT",
        "13.3\" (338 mm)",
        "12",
        ".47\" (11.9 mm)"
      ],
      "page": 20
    },
    {
      "pump": "WARREN RUPP",
      "group": "14",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "14",
        "9.75\" (248 mm)",
        "BEADED",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 20
    },
    {
      "pump": "WARREN RUPP",
      "group": "15",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "15",
        "7.8\" (198 mm)",
        "FLANGE/BOLT",
        "7.0\" (178 mm)",
        "8",
        ".34\" (8.6 mm)"
      ],
      "page": 20
    },
    {
      "pump": "WARREN RUPP",
      "group": "16",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "16",
        "11.3\" (287 mm)",
        "FLANGE/BOLT",
        "10.5\" (267 mm)",
        "8",
        ".5\" (12.7 mm)"
      ],
      "page": 20
    },
    {
      "pump": "WARREN RUPP",
      "group": "PA0104",
      "columns": [
        "PART NUMBER",
        "MATERIAL",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "PA0104",
        "100% PTFE",
        "14.6\" (371 mm)",
        "FLANGE/BOLT",
        "13.31\" (338 mm)",
        "12",
        ".47\" (12 mm)"
      ],
      "page": 20
    },
    {
      "pump": "WARREN RUPP",
      "group": "PA0131",
      "columns": [
        "PART NUMBER",
        "MATERIAL",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "PA0131",
        "100% PTFE",
        "7.75\" (197 mm)",
        "FLANGE/BOLT",
        "7.0\" (178 mm)",
        "8",
        ".34\" (8.6 mm)"
      ],
      "page": 20
    },
    {
      "pump": "WARREN RUPP",
      "group": "PA0132",
      "columns": [
        "PART NUMBER",
        "MATERIAL",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "PA0132",
        "100% PTFE",
        "11.3\" (287 mm)",
        "FLANGE/BOLT",
        "10.5\" (267 mm)",
        "8",
        ".5\" (12.7 mm)"
      ],
      "page": 20
    },
    {
      "pump": "WARREN RUPP",
      "group": "PA0134",
      "columns": [
        "PART NUMBER",
        "MATERIAL",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES"
      ],
      "values": [
        "PA0134",
        "PTFE bonded to rubber backer, no center hole",
        "11.3\" (287 mm)",
        "FLANGE/BOLT",
        "10.5\" (267 mm)",
        "8",
        ".5\" (12.7 mm)"
      ],
      "page": 20
    },
    {
      "pump": "WILDEN",
      "group": "1",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/ DEPTH"
      ],
      "values": [
        "1",
        "NA",
        "N/A",
        "N/A",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 21
    },
    {
      "pump": "WILDEN",
      "group": "2",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/ DEPTH"
      ],
      "values": [
        "2",
        "4.9\" (124 mm)",
        "N/A",
        "N/A",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 21
    },
    {
      "pump": "WILDEN",
      "group": "3",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/ DEPTH"
      ],
      "values": [
        "3",
        "6.6\" (168 mm)",
        "N/A",
        "N/A",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 21
    },
    {
      "pump": "WILDEN",
      "group": "4",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/ DEPTH"
      ],
      "values": [
        "4",
        "8.6\" (219 mm)",
        "N/A",
        "N/A",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 21
    },
    {
      "pump": "WILDEN",
      "group": "5",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/ DEPTH"
      ],
      "values": [
        "5",
        "11.4\" (290 mm)",
        "N/A",
        "N/A",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 21
    },
    {
      "pump": "WILDEN",
      "group": "6",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/ DEPTH"
      ],
      "values": [
        "6",
        "11.4\" (290 mm)",
        "N/A",
        "N/A",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 21
    },
    {
      "pump": "WILDEN",
      "group": "7",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/ DEPTH"
      ],
      "values": [
        "7",
        "14.4\" (366 mm)",
        "N/A",
        "N/A",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 21
    },
    {
      "pump": "WILDEN",
      "group": "8",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/ DEPTH"
      ],
      "values": [
        "8",
        "3.91\" (99 mm)",
        "3.55\" (90 mm)",
        "4",
        ".20\" (5.1 mm)",
        "Male, M6 X 1mm",
        ".306\" (7.77mm)"
      ],
      "page": 21
    },
    {
      "pump": "WILDEN",
      "group": "9",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/ DEPTH"
      ],
      "values": [
        "9",
        "5.66\" (144 mm)",
        "5.22\" (133 mm)",
        "6",
        ".24\" (6.1 mm)",
        "Female, M10 X 1.5mm",
        ".41\" (10.41m)"
      ],
      "page": 21
    },
    {
      "pump": "WILDEN",
      "group": "10",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/ DEPTH"
      ],
      "values": [
        "10",
        "7.47\" (190 mm)",
        "6.94\" (176 mm)",
        "6",
        ".33\" (8.4 mm)",
        "Female, M12 X 1.75mm",
        ".57\" (14.47mm)"
      ],
      "page": 21
    },
    {
      "pump": "WILDEN",
      "group": "11",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/ DEPTH"
      ],
      "values": [
        "11",
        "10.19\" (259 mm)",
        "9.53\" (242 mm)",
        "8",
        ".32\" (8.1 mm)",
        "Female, M16 X 2mm",
        ".65\" (16.51mm)"
      ],
      "page": 21
    },
    {
      "pump": "WILDEN",
      "group": "12",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/ DEPTH"
      ],
      "values": [
        "12",
        "13.28\" (337 mm)",
        "12.56\" (319 mm)",
        "8",
        ".42\" (10.7 mm)",
        "Female, M20 X 2.5mm",
        ".6\" (15.24mm)"
      ],
      "page": 21
    },
    {
      "pump": "YAMADA",
      "group": "1",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "1",
        "4.2” (107 mm)",
        "FLANGE/BOLT",
        "3.8” (96.5 mm)",
        "8",
        ".31” (7.9 mm)",
        "N/A",
        "N/A"
      ],
      "page": 23
    },
    {
      "pump": "YAMADA",
      "group": "2",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "2",
        "5.6” (142 mm)",
        "FLANGE/BOLT",
        "4.9” (124 mm)",
        "6",
        ".38” (9.7 mm)",
        "N/A",
        "N/A"
      ],
      "page": 23
    },
    {
      "pump": "YAMADA",
      "group": "3",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "3",
        "7.1” (180 mm)",
        "FLANGE/BOLT",
        "6.3” (160 mm)",
        "6",
        ".35” (8.9 mm)",
        "N/A",
        "N/A"
      ],
      "page": 23
    },
    {
      "pump": "YAMADA",
      "group": "4*",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "4*",
        "5.75” (146 mm)",
        "FLAT FLANGE",
        "N/A",
        "N/A",
        "N/A",
        "Female, M10 x 1.5",
        ".5” (12.7 mm)"
      ],
      "page": 23
    },
    {
      "pump": "YAMADA",
      "group": "5",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "5",
        "8.3” (211 mm)",
        "FLANGE/BOLT",
        "7.3” (185 mm)",
        "8",
        ".44” (11.2 mm)",
        "N/A",
        "N/A"
      ],
      "page": 23
    },
    {
      "pump": "YAMADA",
      "group": "6",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "6",
        "11.0” (279 mm)",
        "FLANGE/BOLT",
        "10.0” (254 mm)",
        "8",
        ".5” (12.7 mm)",
        "N/A",
        "N/A"
      ],
      "page": 23
    },
    {
      "pump": "YAMADA",
      "group": "7",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "7",
        "12.6” (320 mm)",
        "FLANGE/BOLT",
        "11.7” (297 mm)",
        "8",
        ".5” (12.7 mm)",
        "N/A",
        "N/A"
      ],
      "page": 23
    },
    {
      "pump": "YAMADA",
      "group": "8",
      "columns": [
        "GROUP",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "BOLT CIRCLE DIAMETER",
        "FLANGE BOLT HOLES",
        "DIAMETER / BOLT HOLES",
        "THREAD TYPE",
        "THREAD LENGTH/DEPTH"
      ],
      "values": [
        "8",
        "16.1” (409 mm)",
        "FLANGE/BOLT",
        "15.2” (386 mm)",
        "12",
        ".5” (12.7 mm)",
        "N/A",
        "N/A"
      ],
      "page": 23
    },
    {
      "pump": "YAMADA",
      "group": "9",
      "columns": [
        "GROUP",
        "PART NUMBER",
        "Material",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "THICKNESS",
        "CENTER HOLE DIAMETER"
      ],
      "values": [
        "9",
        "PA0123",
        "100% PTFE",
        "3.3\" (84 mm)",
        "RETAINING RING",
        ".020\" (.5 mm)",
        ".25\" (6.4 mm)"
      ],
      "page": 23
    },
    {
      "pump": "YAMADA",
      "group": "10",
      "columns": [
        "GROUP",
        "PART NUMBER",
        "Material",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "THICKNESS",
        "CENTER HOLE DIAMETER"
      ],
      "values": [
        "10",
        "PA0124",
        "100% PTFE",
        "4.4\" (112 mm)",
        "RETAINING RING",
        ".035\" (.9 mm)",
        ".31\" (7.9 mm)"
      ],
      "page": 23
    },
    {
      "pump": "YAMADA",
      "group": "11",
      "columns": [
        "GROUP",
        "PART NUMBER",
        "Material",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "THICKNESS",
        "CENTER HOLE DIAMETER"
      ],
      "values": [
        "11",
        "PA0112",
        "100% PTFE",
        "5.75\" (146 mm)",
        "RETAINING RING",
        ".055\" (1.4 mm)",
        ".56\" (14.2 mm)"
      ],
      "page": 23
    },
    {
      "pump": "YAMADA",
      "group": "12",
      "columns": [
        "GROUP",
        "PART NUMBER",
        "Material",
        "OUTER DIAMETER",
        "SEALING DESIGN",
        "THICKNESS",
        "CENTER HOLE DIAMETER"
      ],
      "values": [
        "12",
        "PA0113",
        "100% PTFE",
        "6.7\" (170 mm)",
        "RETAINING RING",
        ".055\" (1.4 mm)",
        ".56\" (14.2 mm)"
      ],
      "page": 23
    },
    {
      "pump": "ABEL",
      "group": "1",
      "columns": [
        "GROUP",
        "MODEL",
        "NEOPRENE PART #",
        "OUTLET",
        "OUTER DIAMETER",
        "BOLT CIRCLE DIAMETER",
        "# BOLT HOLES",
        "DIAMETER BOLT HOLES"
      ],
      "values": [
        "1",
        "Viking Type M",
        "PA0020",
        "TBD",
        "9.53 in (242 mm)",
        "N/A",
        "N/A",
        "N/A"
      ],
      "page": 4
    }
  ],
  "page_notes": [
    {
      "pump": "ABEL",
      "page": 4,
      "facts": [
        "Diaphragm designs vary and may be flat one-piece, molded, or two-piece."
      ]
    },
    {
      "pump": "ALMATEC",
      "page": 5,
      "facts": [
        "Integral piston plate with female threads except PA0110, which uses a male stud.",
        "Also uses flange/bolt designs.",
        "Some diaphragms interchange with Dellmeco, Tapflo and Verder pumps."
      ]
    },
    {
      "pump": "ARO",
      "page": 6,
      "facts": [
        "Flange/bolt design, sometimes combined with an outside sealing bead.",
        "Some designs interchange with Binks Gemini II; PA0084 also fits Warren Rupp 1-inch outlet.",
        "PA0410 note is retained in the literal table."
      ]
    },
    {
      "pump": "ASHTON",
      "page": 7,
      "facts": [
        "Beaded design.",
        "Some diaphragms interchange with Blagdon and some Graco models."
      ]
    },
    {
      "pump": "BLAGDON",
      "page": 8,
      "facts": [
        "Flange/bolt design, sometimes with an outside sealing bead.",
        "Some designs interchange with older Graco Husky 1030 and 2140 models."
      ]
    },
    {
      "pump": "DELLMECO",
      "page": 9,
      "facts": [
        "Integral piston design.",
        "Some diaphragms interchange with Almatec, Verder and Tapflo pumps."
      ]
    },
    {
      "pump": "DEPA",
      "page": 10,
      "facts": [
        "Outer sealing bead design; some models interchange with LKM.",
        "DL25 through DL80 require a conversion kit; DL15 does not."
      ]
    },
    {
      "pump": "FLOTRONIC",
      "page": 11,
      "facts": [
        "Outer sealing bead with embedded threaded insert."
      ]
    },
    {
      "pump": "FLUX",
      "page": 12,
      "facts": [
        "Outer sealing bead design."
      ]
    },
    {
      "pump": "GRACO",
      "page": 13,
      "facts": [
        "New designs use an outer sealing bead; older designs use flange/bolt or a combination.",
        "Some designs interchange with Ashton and Blagdon older/Husky models.",
        "Conversion from an overmolded integral piston diaphragm requires inner and outer pistons."
      ]
    },
    {
      "pump": "TAPFLO",
      "page": 14,
      "facts": [
        "Integral piston with bolt holes.",
        "Some diaphragms interchange with Almatec, Verder and Dellmeco pumps."
      ]
    },
    {
      "pump": "VERDER",
      "page": 15,
      "facts": [
        "Catalogue covers beaded, integrated-piston and bolted designs.",
        "Some diaphragms interchange with Almatec, Tapflo, Dellmeco and Warren Rupp.",
        "Some models require conversion parts; Pure models do not."
      ]
    },
    {
      "pump": "VERSAMATIC",
      "page": 16,
      "facts": [
        "New designs use an outer sealing bead; older designs use combined configurations.",
        "Some diaphragms interchange with Wilden and other listed models.",
        "Conversion from Teflon-fitted configurations may require shaft, piston and washer parts."
      ]
    },
    {
      "pump": "WARREN RUPP",
      "page": "17-20",
      "facts": [
        "Most designs use flange/bolt construction; catalogue also includes beaded and 100% PTFE configurations.",
        "Catalogue lists interchange relationships by model.",
        "Only SB3 and SB4 are identified as requiring conversion kits."
      ]
    },
    {
      "pump": "WILDEN",
      "page": 21,
      "facts": [
        "Outer sealing bead design with published interchange notes.",
        "X2 through X15 require conversion kits; X1 series and HP250 do not.",
        "PA0221 is for plastic pumps versus PA0075 for metallic pumps; PA0315 has the outer lip trimmed, while PA0052 is specified if the lip does not interfere with installation."
      ]
    },
    {
      "pump": "YAMADA",
      "page": "22-23",
      "facts": [
        "Catalogue distinguishes exact design, 100% PTFE and newer NDP limitations.",
        "Interchange notes include Iwaki, Iwata, Hethon, Graymills and Johnson.",
        "NDP20 through NDP80 require conversion kits; NDP5 and NDP15 do not.",
        "PA0321 is identified for nonmetallic pumps; PTFE overlay notes are retained in the literal tables."
      ]
    }
  ],
  "translations": {
    "pressure loadable only on molding": "Chỉ chịu áp phía mặt định hình",
    "Few changes in effective area": "Diện tích hiệu dụng ít thay đổi",
    "very large stroke": "Hành trình rất lớn",
    "possible low hysteresis": "Có thể đạt độ trễ thấp",
    "for devices of reduced size": "Dùng cho thiết bị kích thước nhỏ gọn",
    "design part for sealing function": "Chi tiết thiết kế đảm nhận chức năng làm kín",
    "long working lifetime": "Tuổi thọ làm việc dài",
    "no stick-slip effect": "Không có hiện tượng dính – trượt (stick-slip)",
    "Rolling Diaphragms — model dimensions": "Màng cuộn — kích thước theo model",
    "Model": "Model",
    "Thickness(mm)": "Chiều dày (mm)",
    "Literal strings retained; drawing/table does not print a common unit for a–i, while thickness is explicitly mm.": "Cột a–i không ghi đơn vị trong catalogue; chiều dày tính bằng mm.",
    "Rolling Diaphragms — D-model dimensions": "Màng cuộn — kích thước model D",
    "Literal strings retained; drawing/table does not print a common unit for a–n, while thickness is explicitly mm.": "Cột a–n không ghi đơn vị trong catalogue; chiều dày tính bằng mm.",
    "Diaphragm is described as a thin-film core part used in valves, pumps, flow meters and other devices.": "Màng là chi tiết lõi dạng màng mỏng, dùng trong van, bơm, lưu lượng kế và các thiết bị khác.",
    "INEM states that diaphragm thickness and reinforced-fibre position are adjusted to the purpose of use.": "Chiều dày màng và vị trí lớp sợi gia cường được điều chỉnh theo mục đích sử dụng.",
    "INEM states that it supplies standard and non-standard diaphragms through customer-specific design.": "Cung cấp màng tiêu chuẩn và màng phi tiêu chuẩn theo thiết kế riêng của khách hàng.",
    "Temperature, fluid and pressure are listed as external factors used to suggest a diaphragm.": "Nhiệt độ, môi chất và áp suất là các yếu tố dùng để chọn loại màng.",
    "manufacturer-wide design and selection capability; not a finished-family operating limit": "Năng lực thiết kế và tư vấn lựa chọn",
    "Rubber sheet and reinforced fabric are prepared before moulding and vulcanisation.": "Tấm cao su và vải gia cường được chuẩn bị trước khi ép khuôn, lưu hóa.",
    "Vulcanisation time, temperature and pressure are monitored and recorded for future reference.": "Thời gian, nhiệt độ và áp suất lưu hóa được giám sát và lưu hồ sơ.",
    "The finished diaphragm receives a final inspection and is described as traceable.": "Màng thành phẩm được kiểm tra lần cuối, có khả năng truy xuất nguồn gốc.",
    "manufacturer-wide production process": "Quy trình sản xuất",
    "The brochure states an overall synthetic-rubber material temperature span from -60°C to +280°C.": "Dải nhiệt độ chung của các vật liệu cao su tổng hợp: -60°C đến +280°C.",
    "It states resistance to nearly all liquids and gases in use and references DVGW, KTW/WRC and BGA/FDA requirements.": "Chịu được hầu hết các chất lỏng và chất khí thông dụng; có vật liệu đáp ứng DVGW, KTW/WRC và BGA/FDA.",
    "Fabric selection checkpoints are operating pressure, frequency (Hz) and temperature.": "Vải gia cường được chọn theo áp suất làm việc, tần số (Hz) và nhiệt độ.",
    "material portfolio and selection guidance; values must not be treated as operating limits for every formed diaphragm": "Danh mục vật liệu và hướng dẫn chọn vật liệu",
    "Characteristics of the Elastomers": "Đặc tính các loại cao su (elastomer)",
    "Material": "Vật liệu",
    "Code": "Ký hiệu",
    "Compression Set Resistance": "Khả năng chống biến dạng nén dư",
    "Hardness (Shore A)": "Độ cứng (Shore A)",
    "Tensile strength(psi)": "Độ bền kéo (psi)",
    "Elongation": "Độ giãn dài",
    "Max Temperature": "Nhiệt độ tối đa",
    "Resilience": "Độ đàn hồi nảy",
    "usageMarker": "Mức độ sử dụng",
    "Butyl": "Cao su butyl",
    "GOOD": "Tốt",
    "EXCELLENT": "Rất tốt",
    "generally used": "Dùng phổ biến",
    "Chloropene": "Chloroprene (neoprene)",
    "FAIR-GOOD": "Trung bình – tốt",
    "Styrene butadyene": "Styrene butadiene",
    "Ethylene propylene": "Ethylene propylene",
    "FAIR": "Trung bình",
    "Fluoro Carbon": "Fluorocarbon (cao su flo)",
    "GOOD-EXCEL.": "Tốt – rất tốt",
    "specially used": "Dùng cho trường hợp đặc biệt",
    "Fluoro Silicone": "Fluorosilicone",
    "Nitrile": "Nitrile",
    "Hydrogenated Nitrile": "Nitrile hydro hóa",
    "Epichlorohydrine ethylene oxide": "Epichlorohydrin ethylene oxide",
    "Silicone": "Silicone",
    "POOR-EXCEL.": "Kém – rất tốt",
    "Natural rubber": "Cao su thiên nhiên",
    "Urethane": "Urethane",
    "60-100 / 45-75 (Durometer D)": "60-100 / 45-75 (độ cứng Shore D)",
    "Acrylate rubber": "Cao su acrylate",
    "POOR": "Kém",
    "Ethylene acrylate": "Ethylene acrylate",
    "Fabric Characteristics": "Đặc tính vải gia cường",
    "Fabric": "Vải",
    "Tensile Strength": "Độ bền kéo",
    "Maximum Temperature": "Nhiệt độ tối đa",
    "Fabric Gauge (mm)": "Độ dày vải (mm)",
    "General Physical Properties": "Tính chất vật lý chung",
    "Cotton": "Cotton",
    "Fair": "Trung bình",
    "Weak acids resistance, excellent organic solvents resistance": "Chịu axit yếu, chịu dung môi hữu cơ rất tốt",
    "Polyester": "Polyester",
    "Light weight, general purpose, high stability": "Nhẹ, đa dụng, ổn định cao",
    "Polyamide(Nylon)": "Polyamide (nylon)",
    "Excellent": "Rất tốt",
    "High strength, high temperature, good abrasion resistance": "Bền cao, chịu nhiệt cao, chống mài mòn tốt",
    "Polyaramid(NOMEX)": "Polyaramid (NOMEX)",
    "High temperature, mildew resistance": "Chịu nhiệt cao, chống nấm mốc",
    "Polyaramid(KEVLAR)": "Polyaramid (KEVLAR)",
    "Extreme temperature, extreme strength": "Chịu nhiệt rất cao, độ bền rất cao",
    "Nitrile coated polyester": "Polyester phủ nitrile",
    "Good formability": "Dễ tạo hình",
    "Nitrile coated Nylon": "Nylon phủ nitrile",
    "Good": "Tốt",
    "High strength, good formability": "Bền cao, dễ tạo hình",
    "FKM coated polyester": "Polyester phủ FKM",
    "Good chemical resistance": "Kháng hóa chất tốt",
    "EPDM coated Polyester": "Polyester phủ EPDM",
    "General purpose, high stability": "Đa dụng, ổn định cao",
    "EPDM coated Nylon": "Nylon phủ EPDM",
    "Special purpose, high strength, high stability": "Mục đích đặc biệt, bền cao, ổn định cao",
    "Compressor": "Máy nén",
    "Flat Diaphragm": "Màng phẳng",
    "For wheel disc": "Cho đĩa bánh xe",
    "Thread pin(screw) Diaphragm": "Màng có chốt ren",
    "Brake Cylinder Unit": "Bộ xi lanh phanh",
    "For axle disc": "Cho đĩa trục",
    "Page-level labels only; not automatically assigned to every INEM product family.": "Nhãn ứng dụng chung của trang catalogue, không áp cho từng họ sản phẩm.",
    "Nuclear power plant turbine part": "Chi tiết tua-bin nhà máy điện hạt nhân",
    "Reverse engineering of a diaphragm through a real-scale method.": "Thiết kế ngược màng theo mẫu thật, tỷ lệ 1:1.",
    "Model design and product production are shown for approximately three specimens.": "Thiết kế và chế tạo khoảng ba mẫu.",
    "The spread includes designed-diaphragm images.": "Có hình ảnh các màng đã thiết kế.",
    "Ilshin Valve nuclear-power-plant diaphragm": "Màng van Ilshin cho nhà máy điện hạt nhân",
    "Equipment qualification testing is stated.": "Đã thử nghiệm chứng nhận thiết bị (equipment qualification).",
    "The catalogue claims a longer lifetime, 22-times radiation and an affordable price.": "Tuổi thọ dài hơn, chịu bức xạ gấp 22 lần, giá hợp lý.",
    "The catalogue states use in a UAE nuclear power plant.": "Đã sử dụng tại nhà máy điện hạt nhân ở UAE.",
    "S&S Valve diaphragm flex test": "Thử uốn màng cho S&S Valve",
    "After 20,000 cycles no defect is reported.": "Sau 20.000 chu kỳ: không khuyết tật.",
    "After 100,000 cycles small chips are reported without functional defect.": "Sau 100.000 chu kỳ: sứt mẻ nhỏ, không ảnh hưởng chức năng.",
    "The catalogue compares an existing-product result after 50,000 cycles with INEM having no defect after 100,000 cycles.": "So sánh: sản phẩm đang dùng hỏng sau 50.000 chu kỳ; màng INEM không khuyết tật sau 100.000 chu kỳ.",
    "Catalogue does not publish rubber compound, fabric construction, pressure rating, frequency, fluid compatibility or cycle life for this family.": "Chưa có hợp chất cao su, kết cấu vải, áp suất định mức, tần số, môi chất phù hợp và tuổi thọ chu kỳ.",
    "Dimensional columns a–n are not assigned a common printed unit; no unit was inferred.": "Các cột a–n không ghi đơn vị trong catalogue.",
    "trang in 04; manufacturer-issued brochure": "Trang in 04 · Brochure của hãng",
    "KIDUCO commercial relationship": "Quan hệ thương mại của KIDUCO",
    "Uniformly fixed in the compressor by means of a threaded pin.": "Được cố định đều trong máy nén bằng chốt ren.",
    "Force transfer is distributed onto the large area of the screw-thread flanks compared with a bayonet fitting.": "So với khớp ngàm (bayonet), lực được truyền và phân bố trên diện tích lớn của sườn ren.",
    "Threaded pin(screw) Diaphragms — square flange": "Màng có chốt ren — mặt bích vuông",
    "Valve Size(mm)": "Cỡ van (mm)",
    "Valve-size header explicitly uses mm and inch nominal sizes; dimensional columns are reproduced literally without adding an inferred unit.": "Cỡ van ghi theo mm và inch; các cột kích thước không ghi đơn vị trong catalogue.",
    "Threaded pin(screw) Diaphragms — round flange": "Màng có chốt ren — mặt bích tròn",
    "The table does not print a common unit for dimensional columns; no unit was inferred.": "Các cột kích thước không ghi đơn vị trong catalogue.",
    "compressor": "Máy nén",
    "trang in 05; manufacturer-issued brochure": "Trang in 05 · Brochure của hãng",
    "pressure loadable on both sides": "Chịu áp được cả hai phía",
    "same effective area on both sides": "Diện tích hiệu dụng như nhau ở hai phía",
    "average stroke": "Hành trình trung bình",
    "low hysteresis": "Độ trễ thấp",
    "No dimensions, material, reinforcement, mounting detail, pressure, frequency, temperature, fluid or cycle-life values are published for this family.": "Chưa có kích thước, vật liệu, lớp gia cường, cách lắp, áp suất, tần số, nhiệt độ, môi chất và tuổi thọ chu kỳ.",
    "trang in 06; manufacturer-issued brochure": "Trang in 06 · Brochure của hãng",
    "limited stroke as defined": "Hành trình giới hạn theo thiết kế",
    "pressure loadable in loop direction": "Chịu áp theo chiều nếp gợn",
    "small effective surface change": "Diện tích hiệu dụng thay đổi ít",
    "very long working lifetime": "Tuổi thọ làm việc rất dài",
    "Premium-grade Neoprene (CR) reinforced with 22 oz duck insert; fabric finish.": "Neoprene (CR) loại cao cấp, gia cường lớp vải bố (duck) 22 oz; bề mặt vân vải.",
    "durometer Shore A": "Shore A",
    "sheet material": "Vật liệu tấm",
    "current sheet-material commerce listing, not a formed-diaphragm operating envelope": "Vật liệu tấm, không phải giới hạn vận hành của màng định hình",
    "0.0625 to 0.250 inch": "0,0625 đến 0,250 inch",
    "rolls": "Cuộn",
    "flat discs": "Đĩa phẳng",
    "molded diaphragms": "Màng đúc định hình",
    "Petroleum based oils": "Dầu gốc dầu mỏ",
    "Wastewater": "Nước thải",
    "Air": "Không khí",
    "Style 7992 variants in current Garlock diaphragm-sheet listing": "Các mã Style 7992 trên trang tấm vật liệu màng hiện hành của Garlock",
    "Item Number": "Mã hàng",
    "Nominal Thickness": "Chiều dày danh nghĩa",
    "Width": "Khổ rộng",
    "Length": "Chiều dài",
    "20 yards": "20 yard",
    "10 yards": "10 yard",
    "current manufacturer commerce variants; not formed-diaphragm dimensions": "Các mã hàng đang bán, không phải kích thước màng định hình.",
    "Garlock 7992 specification-sheet properties": "Tính chất theo spec sheet Garlock 7992",
    "Section or method": "Mục / phương pháp",
    "Property": "Tính chất",
    "Value": "Giá trị",
    "Color": "Màu",
    "Black": "Đen",
    "Composition": "Thành phần",
    "Neoprene diaphragm with 22oz. hose duck fabric insert": "Màng neoprene với lớp vải bố (hose duck) 22 oz",
    "Durometer, Shore A": "Độ cứng, Shore A",
    "Temperature, °F (°C)": "Nhiệt độ, °F (°C)",
    "Pressure, Maximum, psig (bar)": "Áp suất tối đa, psig (bar)",
    "Finish Available": "Bề mặt cung cấp",
    "Thru 1/8 inch": "Đến 1/8 inch",
    "Smooth": "Trơn",
    "Over 1/8 inch": "Trên 1/8 inch",
    "Number of Plies": "Số lớp vải",
    "Thread Count per inch": "Mật độ sợi trên inch",
    "Warp": "Sợi dọc",
    "Fill": "Sợi ngang",
    "Yarns (ply)": "Sợi (số lớp)",
    "Elastomer Tensile Strength, psi (N/mm2)": "Độ bền kéo của cao su, psi (N/mm2)",
    "Insert Tensile Strength, warp and fill, psi (N/mm2)": "Độ bền kéo lớp vải, dọc và ngang, psi (N/mm2)",
    "Elastomer Ultimate Elongation, %": "Độ giãn dài khi đứt của cao su, %",
    "Burst test across 2 inch (50mm) dia. opening; 1/8 inch - 1 ply, psi (bar)": "Áp suất nổ qua lỗ đường kính 2 inch (50 mm); dày 1/8 inch – 1 lớp, psi (bar)",
    "m factor": "Hệ số m",
    "y factor, psi (N/mm2)": "Hệ số y, psi (N/mm2)",
    "Line Call Out": "Mã phân loại (line callout)",
    "sheet-material typical properties; not finished diaphragm operating limits": "Tính chất điển hình của vật liệu tấm, không phải giới hạn vận hành của màng thành phẩm.",
    "General guide; not the sole means of selecting or rejecting the material.": "Chỉ là hướng dẫn chung; không phải căn cứ duy nhất để chọn hay loại vật liệu.",
    "Values do not constitute specification limits.": "Các giá trị không phải giới hạn kỹ thuật cam kết.",
    "Consult Garlock Applications Engineering when approaching maximum or minimum ratings.": "Khi làm việc gần giá trị tối đa hoặc tối thiểu, cần hỏi bộ phận kỹ thuật ứng dụng của Garlock.",
    "ASTM D2000 line callout is for rubber compound only, not fabric.": "Mã phân loại ASTM D2000 chỉ áp dụng cho hợp chất cao su, không áp dụng cho lớp vải.",
    "No formed-diaphragm dimensions, stroke, pump model compatibility, finished-part pressure rating or cycle-life value is published on the reviewed current page.": "Chưa có kích thước màng định hình, hành trình, model bơm tương thích, áp suất định mức và tuổi thọ chu kỳ của thành phẩm.",
    "The current listing temperature range is retained as sheet-material data and is not promoted to a universal finished-diaphragm limit.": "Dải nhiệt độ là của vật liệu tấm, không phải giới hạn chung của màng thành phẩm.",
    "pumps": "Bơm",
    "valves": "Van",
    "pressure regulators": "Bộ điều áp",
    "flow regulating equipment": "Thiết bị điều tiết lưu lượng",
    "pneumatic devices": "Thiết bị khí nén",
    "Overview / Features and Benefits / Typical Applications; manufacturer product page": "Tổng quan / Đặc điểm và lợi ích / Ứng dụng điển hình; trang sản phẩm của hãng",
    "Style 7992 listing; manufacturer product listing": "Danh sách Style 7992; trang danh sách sản phẩm của hãng",
    "Material Properties / Physical Properties; manufacturer specification sheet": "Tính chất vật liệu / Tính chất vật lý; spec sheet của hãng",
    "Premium-grade Neoprene (CR) reinforced with 13 oz nylon insert; fabric finish.": "Neoprene (CR) loại cao cấp, gia cường lớp vải nylon 13 oz; bề mặt vân vải.",
    "REACH Compliant": "Đạt REACH",
    "RoHS Compliant": "Đạt RoHS",
    "Style 8798 variants in current Garlock diaphragm-sheet listing": "Các mã Style 8798 trên trang tấm vật liệu màng hiện hành của Garlock",
    "current manufacturer collection and individual product-page rows; distinct current item codes are preserved even when nominal dimensions overlap": "Các mã hàng đang bán; giữ riêng từng mã dù kích thước danh nghĩa trùng nhau.",
    "The current manufacturer collection lists item 51119-8838 at 0.094 inch by 48.000 inch and item 51773-8346 at 0.125 inch by 48.000 inch, 20 yards.": "Mã 51119-8838: 0,094 × 48,000 inch; mã 51773-8346: 0,125 × 48,000 inch, cuộn 20 yard.",
    "Item 51773-8346 is retained separately from 51119-8846 because Garlock publishes both identifiers.": "51773-8346 và 51119-8846 là hai mã hàng riêng, cùng chiều dày danh nghĩa.",
    "Lengths remain null where the reviewed official listing did not explicitly expose a continuous-length value.": "Ô chiều dài để trống khi hãng không ghi chiều dài cuộn.",
    "Garlock 8798 specification-sheet properties": "Tính chất theo spec sheet Garlock 8798",
    "Neoprene diaphragm reinforced with 13 oz. nylon fabric insert": "Màng neoprene gia cường lớp vải nylon 13 oz",
    "Temperature, Maximum °F (°C)": "Nhiệt độ tối đa, °F (°C)",
    "P x T (max.), psig x °F (bar x °C)": "P × T (tối đa), psig × °F (bar × °C)",
    "Satin": "Mờ (satin)",
    "Burst test across 2 inch (50mm) dia. opening; 1/16 inch - 1 ply, psi (bar)": "Áp suất nổ qua lỗ đường kính 2 inch (50 mm); dày 1/16 inch – 1 lớp, psi (bar)",
    "No formed-diaphragm dimensions, stroke, pump-model compatibility or finished-part cycle-life value is published on the reviewed sheet-material pages.": "Chưa có kích thước màng định hình, hành trình, model bơm tương thích và tuổi thọ chu kỳ của thành phẩm.",
    "Lengths remain unconfirmed for variants whose reviewed official listing does not print a continuous-length value.": "Chiều dài cuộn chưa xác nhận với các mã hãng không ghi.",
    "Style 8798 Celsius maximum": "Nhiệt độ tối đa (°C) của Style 8798",
    "+250°F (+120°C)": "+250°F (+120°C)",
    "32°F - 250°F / 0°C - 121°C": "32°F – 250°F / 0°C – 121°C",
    "Preserve both published conversions; do not silently normalize the one-degree rounding difference.": "Chênh lệch 1 °C do làm tròn khi quy đổi đơn vị.",
    "Style 8798 listing; manufacturer product listing": "Danh sách Style 8798; trang danh sách sản phẩm của hãng",
    "Item dimensions; manufacturer product page": "Kích thước mã hàng; trang sản phẩm của hãng",
    "Item dimensions and continuous length; manufacturer product page": "Kích thước mã hàng và chiều dài cuộn; trang sản phẩm của hãng",
    "100% virgin modified PTFE on the current product page; the 2020 specification sheet prints Composition: PTFE.": "100% PTFE nguyên sinh biến tính (spec sheet 2020 ghi: PTFE).",
    "Clear, translucent": "Trong, mờ đục",
    "Strong acids": "Axit mạnh",
    "caustics": "Kiềm",
    "solvents": "Dung môi",
    "food and beverage products": "Thực phẩm và đồ uống",
    "800 psig (55 bar)": "800 psig (55 bar)",
    "general sheet-material/flange guide, not a diaphragm operating limit": "Hướng dẫn cho vật liệu tấm / mặt bích, không phải giới hạn khi làm màng",
    "Will Not Support Flame": "Không duy trì ngọn lửa",
    "Will Not Support": "Không tạo điều kiện phát triển",
    "ADC Free": "Không chứa ADC (thành phần nguồn gốc động vật)",
    "Garlock states it cannot specify temperature limits for Style 3522 used as a diaphragm because geometry, displacement and speed affect performance; equipment used at 40°F to 200°F should be de-rated for speed and pressure.": "Không có giới hạn nhiệt độ cố định khi dùng Style 3522 làm màng vì hình dạng, hành trình và tốc độ ảnh hưởng đến tuổi thọ; thiết bị làm việc ở 40°F–200°F cần giảm định mức tốc độ và áp suất.",
    "GYLON Style 3522 typical physical properties": "Tính chất vật lý điển hình của GYLON Style 3522",
    "Method": "Phương pháp",
    "Compressibility, average, %": "Độ nén trung bình, %",
    "Recovery, %": "Độ phục hồi, %",
    "Creep Relaxation, %": "Độ chùng ứng suất (creep relaxation), %",
    "Tensile, Across Grain, psi (N/mm2)": "Độ bền kéo ngang thớ, psi (N/mm2)",
    "Specific Gravity": "Tỷ trọng",
    "Ultimate Elongation, %": "Độ giãn dài khi đứt, %",
    "Gas Permeability (Nitrogen), cc/M2/24 hrs": "Độ thấm khí (nitơ), cc/m²/24 giờ",
    "Garlock Method(3)": "Phương pháp Garlock (3)",
    "Gas Permeability (Helium), Atm.cc/sec": "Độ thấm khí (heli), atm.cc/giây",
    "MIT Flex Endurance, million cycles": "Độ bền uốn MIT, triệu chu kỳ",
    "Garlock Method": "Phương pháp Garlock",
    "Stretch Void Index (SVI), %": "Chỉ số rỗng khi kéo giãn (SVI), %",
    "sheet-material test data; not finished diaphragm operating limits": "Số liệu thử của vật liệu tấm, không phải giới hạn vận hành của màng thành phẩm.",
    "Helium permeability result is based on 1/16 inch sheet at room temperature under 1 bar differential pressure.": "Kết quả thấm heli đo trên tấm dày 1/16 inch ở nhiệt độ phòng, chênh áp 1 bar.",
    "MIT flex endurance is based on 0.020 inch sheet.": "Độ bền uốn MIT đo trên tấm dày 0,020 inch.",
    "Values are typical and do not constitute specification limits.": "Các giá trị là điển hình, không phải giới hạn kỹ thuật cam kết.",
    "UHT dairy valves": "Van dây chuyền sữa tiệt trùng UHT",
    "Test reported 150°C, 13,000 cycles and 8,000 hours.": "Kết quả thử: 150°C, 13.000 chu kỳ, 8.000 giờ.",
    "10 bar": "10 bar",
    "API 675 dosing pump valve seats": "Đế van bơm định lượng API 675",
    "hydrocarbons": "Hydrocacbon",
    "25-140 strokes/min": "25–140 hành trình/phút",
    "No universal formed-diaphragm temperature, pressure, dimensions, stroke or ordering codes are published; application engineering is required.": "Chưa có nhiệt độ, áp suất, kích thước, hành trình và mã đặt hàng chung cho màng định hình; cần tính toán theo từng ứng dụng.",
    "The case-study conditions on brochure pages 6–7 are application examples and are not copied as product ratings.": "Điều kiện ở các ví dụ trang 6–7 chỉ là ví dụ ứng dụng, không phải thông số định mức.",
    "metering pumps": "Bơm định lượng (metering)",
    "dosing pumps": "Bơm châm hóa chất (dosing)",
    "diverting valves": "Van chuyển hướng",
    "aseptic valves": "Van vô trùng",
    "double diaphragm pumps": "Bơm màng kép",
    "SIP cleaning": "Tiệt trùng tại chỗ (SIP)",
    "semiconductor": "Bán dẫn",
    "pharmaceutical": "Dược phẩm",
    "food and beverage": "Thực phẩm và đồ uống",
    "GYLON Style 3522 temperature and pressure": "Nhiệt độ và áp suất của GYLON Style 3522",
    "General material maximum +500°F (+260°C) and 800 psig (55 bar), based on ANSI RF flanges at preferred torque.": "Giới hạn chung của vật liệu +500°F (+260°C) và 800 psig (55 bar), xác định trên mặt bích ANSI RF ở mô-men siết khuyến nghị.",
    "Garlock cannot specify a temperature limit for diaphragm use; geometry, displacement and speed affect performance, and 40°F–200°F service should be de-rated for speed and pressure.": "Không có giới hạn nhiệt độ cố định khi dùng làm màng; hình dạng, hành trình và tốc độ ảnh hưởng đến tuổi thọ; ở 40°F–200°F cần giảm định mức tốc độ và áp suất.",
    "Retain both statements and label the numeric maxima as sheet/flange material guidance, not a formed-diaphragm rating.": "Giá trị tối đa là hướng dẫn cho vật liệu tấm / mặt bích, không phải định mức khi làm màng.",
    "Material Properties / Typical Physical Properties / Notes; manufacturer specification sheet": "Tính chất vật liệu / Tính chất vật lý điển hình / Ghi chú; spec sheet của hãng",
    "trang in 3; manufacturer catalogue": "Trang in 3 · Catalogue của hãng",
    "Product description / Specifications; manufacturer product page": "Mô tả sản phẩm / Tiêu chuẩn; trang sản phẩm của hãng",
    "One-piece composite with high-performance PTFE sheet on the wetted side bonded to reinforced rubber backing; patented rib construction.": "Màng liền một khối dạng composite: mặt tiếp xúc môi chất là tấm PTFE hiệu năng cao, liên kết với lớp cao su gia cường phía sau; kết cấu gân có bằng sáng chế.",
    "all media in pH 0-14 range, except molten alkali metals and elemental fluorine": "Mọi môi chất trong dải pH 0–14, trừ kim loại kiềm nóng chảy và flo nguyên tố",
    "manufacturer-published material resistance statement; application suitability must be evaluated": "Khả năng kháng của vật liệu; cần đánh giá theo từng ứng dụng",
    "average 3.5 times longer than conventional PTFE diaphragms": "Trung bình dài gấp 3,5 lần màng PTFE thông thường",
    "documented case histories/field testing, not a guaranteed cycle count for every application": "Theo kết quả thực tế và thử nghiệm hiện trường, không phải số chu kỳ cam kết",
    "FOR INDUSTRIAL USE ONLY. Not for use in food, drug, cosmetic or medical device manufacturing, processing or packaging operations.": "CHỈ DÙNG CHO CÔNG NGHIỆP. Không dùng trong sản xuất, chế biến hay đóng gói thực phẩm, dược phẩm, mỹ phẩm hoặc thiết bị y tế.",
    "One-piece design; may incorporate bolt holes or a perimeter sealing bead.": "Thiết kế liền một khối; có thể có lỗ bu lông hoặc gờ làm kín quanh chu vi.",
    "Garlock states that actual diaphragm temperature limits cannot be universally specified because geometry, displacement and speed affect performance; equipment from 40°F to 200°F should be de-rated for speed and pressure.": "Không có giới hạn nhiệt độ chung cho màng vì hình dạng, hành trình và tốc độ ảnh hưởng đến tuổi thọ; thiết bị làm việc từ 40°F đến 200°F cần giảm định mức tốc độ và áp suất.",
    "ATEX availability is limited to neoprene diaphragms used in ATEX-compliant pumps.": "Chỉ màng lót neoprene dùng trong bơm đạt ATEX mới được dùng cho môi trường ATEX.",
    "Garlock ONE-UP backing temperature ranges": "Dải nhiệt độ theo lớp cao su lót của Garlock ONE-UP",
    "Backing": "Lớp lót",
    "Temperature range °C": "Dải nhiệt độ °C",
    "Temperature range °F": "Dải nhiệt độ °F",
    "ONE-UP material/construction range published by Garlock; application suitability still requires evaluation": "Dải theo vật liệu và kết cấu ONE-UP; cần đánh giá theo từng ứng dụng.",
    "Conventional PTFE versus GORE PTFE test data": "Số liệu thử nghiệm PTFE thông thường so với PTFE GORE",
    "ASTM Method": "Phương pháp ASTM",
    "Sample Thickness": "Chiều dày mẫu",
    "Sample Width": "Bề rộng mẫu",
    "Conventional PTFE (Literature)": "PTFE thông thường (tài liệu)",
    "GORE PTFE (Test Data)": "PTFE GORE (số liệu thử)",
    "Flex Life (MM cycles)": "Tuổi thọ uốn (triệu chu kỳ)",
    "Impact Strength (ft lbs/in)": "Độ bền va đập (ft·lb/in)",
    "Tensile Strength (psi)": "Độ bền kéo (psi)",
    "Mullins Burst (psi)": "Áp suất nổ Mullen (psi)",
    "Tensile Creep (1000hr, 1000psi)": "Độ rão kéo (1000 giờ, 1000 psi)",
    "laboratory material comparison, not a finished diaphragm dimensional or operating table": "So sánh vật liệu trong phòng thí nghiệm, không phải kích thước hay thông số vận hành của màng thành phẩm.",
    "Sample dimensions compare conventional PTFE with Garlock PTFE for testing and do not represent actual diaphragm dimensions.": "Kích thước mẫu chỉ dùng cho thử nghiệm so sánh, không phải kích thước màng thực tế.",
    "* Test was stopped over time.": "* Thử nghiệm được dừng khi quá thời gian.",
    "** Actual test results for conventional PTFE film.": "** Kết quả thử thực tế của màng PTFE thông thường.",
    "Resin transfer": "Bơm chuyển nhựa (resin)",
    "Original OEM diaphragms lasted one to two months; the replacement ONE-UP diaphragm with neoprene backing lasted twelve months.": "Màng OEM ban đầu dùng được 1–2 tháng; màng ONE-UP lót neoprene thay thế dùng được 12 tháng.",
    "resins with particles": "Nhựa có lẫn hạt rắn",
    "Ordering rows reproduce published pump models, outlets, part numbers and dimensions; they are not universal operating limits.": "Bảng tra gồm model bơm, cửa xả, mã hàng và kích thước theo catalogue; không phải giới hạn vận hành.",
    "The laboratory sample dimensions explicitly do not represent actual diaphragm dimensions.": "Kích thước mẫu thử không phải kích thước màng thực tế.",
    "air-operated diaphragm pumps": "Bơm màng khí nén (AODD)",
    "chemical processing": "Chế biến hóa chất",
    "paint manufacturing": "Sản xuất sơn",
    "solvent manufacturing": "Sản xuất dung môi",
    "detergent manufacturing": "Sản xuất chất tẩy rửa",
    "wastewater treatment": "Xử lý nước thải",
    "company and contact information": "Thông tin công ty và người liên hệ",
    "pump manufacturer": "Hãng bơm",
    "pump type": "Kiểu bơm",
    "pump model": "Model bơm",
    "pump size": "Cỡ bơm",
    "housing material: metal or plastic": "Vật liệu thân bơm: kim loại hay nhựa",
    "media": "Môi chất",
    "abrasive service": "Môi chất có mài mòn hay không",
    "pressure": "Áp suất",
    "temperature": "Nhiệt độ",
    "FDA requirement": "Yêu cầu FDA",
    "current diaphragm material": "Vật liệu màng đang dùng",
    "diaphragm design": "Kiểu màng",
    "connection styles": "Kiểu liên kết",
    "outside diameter": "Đường kính ngoài",
    "inside diameter": "Đường kính trong",
    "number of bolt holes": "Số lỗ bu lông",
    "bolt-hole diameter": "Đường kính lỗ bu lông",
    "remarks": "Ghi chú khác",
    "ONE-UP wetted-face PTFE description": "Mô tả lớp PTFE mặt tiếp xúc môi chất của ONE-UP",
    "High performance PTFE GORE sheet.": "Tấm PTFE GORE hiệu năng cao.",
    "Proprietary 100% PTFE on wetted side.": "Mặt tiếp xúc môi chất bằng 100% PTFE độc quyền của Garlock.",
    "Treat as document-era terminology, not proof that every current configuration uses a separately branded GORE sheet; preserve source wording.": "Cách gọi khác nhau theo thời điểm phát hành tài liệu; không khẳng định mọi cấu hình hiện nay đều dùng tấm PTFE GORE.",
    "ONE-UP rubber-backing temperature ranges": "Dải nhiệt độ theo lớp cao su lót của ONE-UP",
    "Neoprene -10°C to +93°C; EPDM -10°C to +137°C; Viton 0°C to +176°C.": "Neoprene -10°C đến +93°C; EPDM -10°C đến +137°C; Viton 0°C đến +176°C.",
    "Neoprene -23°C to +93°C; EPDM and FDA EPDM -29°C to +149°C; Viton -7°C to +176°C.": "Neoprene -23°C đến +93°C; EPDM và EPDM FDA -29°C đến +149°C; Viton -7°C đến +176°C.",
    "Retain source-specific ranges and the catalogue warning that actual diaphragm limits depend on geometry, displacement and speed; do not create a single universal range.": "Dùng dải theo đúng tài liệu tương ứng; giới hạn thực tế phụ thuộc hình dạng, hành trình và tốc độ.",
    "manufacturer datasheet": "Datasheet của hãng",
    "trang in 5; manufacturer catalogue": "Trang in 5 · Catalogue của hãng",
    "trang PDF 2-23; manufacturer ordering catalogue": "Trang PDF 2–23 · Catalogue đặt hàng của hãng",
    "GYLON PTFE diaphragm material with proprietary EPDM rubber backing and the patented ONE-UP rib construction.": "Vật liệu màng PTFE GYLON, lớp lót cao su EPDM độc quyền và kết cấu gân ONE-UP có bằng sáng chế.",
    "finished GYLON ONE-UP line as published in the manufacturer brochure": "Áp dụng cho màng GYLON ONE-UP thành phẩm",
    "Recommended for non-abrasive service because it is not as abrasion resistant as industrial ONE-UP.": "Khuyến nghị cho môi chất không mài mòn vì chịu mài mòn kém hơn ONE-UP công nghiệp.",
    "40°F / -4°C minimum as printed; internally inconsistent Fahrenheit/Celsius conversion retained as a source conflict": "Tối thiểu 40°F / -4°C theo bản in; hai giá trị quy đổi không khớp (xem mục chênh lệch nguồn)",
    "FDA EPDM backing: -29°C to +149°C": "Lót EPDM FDA: -29°C đến +149°C",
    "The ordering catalogue warns that actual diaphragm limits depend on geometry, displacement and speed.": "Giới hạn thực tế của màng phụ thuộc hình dạng, hành trình và tốc độ.",
    "Pharmaceutical AODD pumps": "Bơm màng khí nén (AODD) ngành dược",
    "After twelve months, the customer decided to convert more than 80 units.": "Sau 12 tháng, khách hàng quyết định chuyển đổi hơn 80 bơm.",
    "acids, solvents and active substances": "Axit, dung môi và hoạt chất",
    "dry running": "Có chạy khô",
    "Ordering rows reproduce published pump models, outlets, part numbers and dimensions; application engineering remains required for operating limits.": "Bảng tra gồm model bơm, cửa xả, mã hàng và kích thước theo catalogue; giới hạn vận hành cần xác định theo từng ứng dụng.",
    "air-operated diaphragm pumps for food and pharmaceutical applications": "Bơm màng khí nén cho ngành thực phẩm và dược",
    "GYLON ONE-UP minimum temperature": "Nhiệt độ tối thiểu của GYLON ONE-UP",
    "+4°C (+40°F).": "+4°C (+40°F).",
    "40°F / -4°C as printed; the conversion signs conflict.": "Bản in ghi 40°F / -4°C; hai giá trị quy đổi không khớp (40°F ≈ +4°C).",
    "Preserve the disagreement and do not silently choose a corrected conversion.": "Cần xác nhận nhiệt độ tối thiểu với Garlock khi làm việc gần 0 °C.",
    "GY0045 outlet size for Wilden group 4 models": "Cỡ cửa xả của GY0045 cho các model Wilden nhóm 4",
    "Wilden M4/A4/P4/T4/W4/PX4/P400/PV400/PV420/PX400/PX430/XPX400 group row prints 1.5 in (38 mm).": "Dòng nhóm Wilden M4/A4/P4/T4/W4/PX4/P400/PV400/PV420/PX400/PX430/XPX400 ghi cửa xả 1,5 in (38 mm).",
    "Current GY0045 page describes the same listed Wilden models as 1-1/4 in equipment.": "Trang GY0045 hiện hành ghi các model Wilden này là bơm cỡ 1-1/4 in.",
    "Retain both published sizes and require application confirmation; do not silently normalize one source to the other.": "Cần xác nhận cỡ cửa xả thực tế của bơm trước khi đặt hàng.",
    "trang in 4; manufacturer catalogue": "Trang in 4 · Catalogue của hãng",
    "manufacturer product page": "Trang sản phẩm của hãng",
    "Call Garlock": "Liên hệ Garlock",
    "Call Garlock**": "Liên hệ Garlock**",
    "** PA0131 Outer Diaphragm": "** PA0131 màng ngoài",
    "** PA0132 Outer Diaphragm": "** PA0132 màng ngoài",
    "TBD": "Chưa xác định (TBD)",
    "GROUP": "Nhóm",
    "OUTER DIAMETER": "Đường kính ngoài",
    "BOLD CIRCLE DIAMETER": "Đường kính vòng lỗ bu lông",
    "BOLT CIRCLE DIAMETER": "Đường kính vòng lỗ bu lông",
    "# BOLT HOLES (OD)": "Số lỗ bu lông (vành ngoài)",
    "# BOLT HOLES": "Số lỗ bu lông",
    "DIAMETER BOLT HOLES": "Đường kính lỗ bu lông",
    "DIAMETER / BOLT HOLES": "Đường kính lỗ bu lông",
    "THREAD TYPE": "Kiểu ren",
    "THREAD LENGTH/DEPTH": "Chiều dài / sâu ren",
    "THREAD LENGTH/ DEPTH": "Chiều dài / sâu ren",
    "FLANGE BOLT HOLES": "Lỗ bu lông mặt bích",
    "SEALING DESIGN": "Kiểu làm kín",
    "DIAMETER OF CENTER HOLE": "Đường kính lỗ tâm",
    "CENTER HOLE DIAMETER": "Đường kính lỗ tâm",
    "INNER BOLT CIRCLE DIAMETER": "Đường kính vòng lỗ bu lông trong",
    "CENTER BOLT HOLES": "Lỗ bu lông ở tâm",
    "INSERT INTERNAL DIAMETER": "Đường kính trong của ống lót ren",
    "INTERNAL THREAD": "REN TRONG",
    "PART NUMBER": "Mã hàng",
    "MATERIAL": "Vật liệu",
    "THICKNESS": "Chiều dày",
    "MODEL": "MODEL",
    "NEOPRENE PART #": "Mã lót neoprene",
    "OUTLET": "Cửa xả",
    "Male, M6 x 1mm": "Ren ngoài, M6 x 1mm",
    "Male, M6 x 1 mm": "Ren ngoài, M6 x 1 mm",
    "Male, M6 X 1mm": "Ren ngoài, M6 X 1mm",
    "Female, M10 x 1.5mm": "Ren trong, M10 x 1.5mm",
    "Female, M12 x 1.75mm": "Ren trong, M12 x 1.75mm",
    "Female, M16 x 2mm": "Ren trong, M16 x 2mm",
    "Female, M20 x 2.5mm": "Ren trong, M20 x 2.5mm",
    "Female, M10 x 1.5 mm": "Ren trong, M10 x 1.5 mm",
    "Female, M12 x 1.75 mm": "Ren trong, M12 x 1.75 mm",
    "Female, M16 x 2 mm": "Ren trong, M16 x 2 mm",
    "Female, M20 x 2.5 mm": "Ren trong, M20 x 2.5 mm",
    "Female, M10 X 1.5mm": "Ren trong, M10 X 1.5mm",
    "Female, M12 X 1.75mm": "Ren trong, M12 X 1.75mm",
    "Female, M16 X 2mm": "Ren trong, M16 X 2mm",
    "Female, M20 X 2.5mm": "Ren trong, M20 X 2.5mm",
    "Female, M10 x 1.5": "Ren trong, M10 x 1.5",
    "11.86” x 11.86” x 4” OCTAGON": "Bát giác 11.86” x 11.86” x 4”",
    "14.90” x 14.90” x 4” OCTAGON": "Bát giác 14.90” x 14.90” x 4”",
    "BEAD": "Gờ làm kín",
    "Bead": "Gờ làm kín",
    "BEADED": "Có gờ làm kín",
    "Flange & Bead": "Mặt bích & gờ làm kín",
    "Flange": "Mặt bích",
    "FLANGED": "Mặt bích",
    "FLANGED/BOLT": "Mặt bích / bu lông",
    "FLANGE/BOLT": "Mặt bích / bu lông",
    "FLAT FLANGE": "Mặt bích phẳng",
    "RETAINING RING": "Vòng hãm",
    "PTFE bonded to rubber backer, no center hole": "PTFE liên kết lớp cao su lót, không có lỗ tâm",
    "Diaphragm designs vary and may be flat one-piece, molded, or two-piece.": "Kiểu màng khác nhau: phẳng liền khối, đúc định hình hoặc hai mảnh.",
    "Integral piston plate with female threads except PA0110, which uses a male stud.": "Đĩa piston liền khối có ren trong, trừ PA0110 dùng chốt ren ngoài.",
    "Also uses flange/bolt designs.": "Cũng có kiểu mặt bích / bu lông.",
    "Some diaphragms interchange with Dellmeco, Tapflo and Verder pumps.": "Một số màng lắp lẫn được với bơm Dellmeco, Tapflo và Verder.",
    "Flange/bolt design, sometimes combined with an outside sealing bead.": "Kiểu mặt bích / bu lông, đôi khi kết hợp gờ làm kín vành ngoài.",
    "Some designs interchange with Binks Gemini II; PA0084 also fits Warren Rupp 1-inch outlet.": "Một số kiểu lắp lẫn với Binks Gemini II; PA0084 cũng lắp được bơm Warren Rupp cửa xả 1 inch.",
    "PA0410 note is retained in the literal table.": "PA0410 có ghi chú riêng trong catalogue.",
    "Beaded design.": "Kiểu có gờ làm kín.",
    "Some diaphragms interchange with Blagdon and some Graco models.": "Một số màng lắp lẫn với Blagdon và một số model Graco.",
    "Flange/bolt design, sometimes with an outside sealing bead.": "Kiểu mặt bích / bu lông, đôi khi có gờ làm kín vành ngoài.",
    "Some designs interchange with older Graco Husky 1030 and 2140 models.": "Một số kiểu lắp lẫn với các model Graco Husky 1030 và 2140 đời cũ.",
    "Integral piston design.": "Kiểu piston liền khối.",
    "Some diaphragms interchange with Almatec, Verder and Tapflo pumps.": "Một số màng lắp lẫn với bơm Almatec, Verder và Tapflo.",
    "Outer sealing bead design; some models interchange with LKM.": "Kiểu gờ làm kín vành ngoài; một số model lắp lẫn với LKM.",
    "DL25 through DL80 require a conversion kit; DL15 does not.": "Từ DL25 đến DL80 cần bộ chuyển đổi; DL15 thì không.",
    "Outer sealing bead with embedded threaded insert.": "Gờ làm kín vành ngoài, có ống lót ren đúc liền.",
    "Outer sealing bead design.": "Kiểu gờ làm kín vành ngoài.",
    "New designs use an outer sealing bead; older designs use flange/bolt or a combination.": "Kiểu mới dùng gờ làm kín vành ngoài; kiểu cũ dùng mặt bích / bu lông hoặc kết hợp.",
    "Some designs interchange with Ashton and Blagdon older/Husky models.": "Một số kiểu lắp lẫn với Ashton và các model Blagdon đời cũ / Husky.",
    "Conversion from an overmolded integral piston diaphragm requires inner and outer pistons.": "Chuyển từ màng piston liền khối đúc phủ cần thêm piston trong và piston ngoài.",
    "Integral piston with bolt holes.": "Piston liền khối có lỗ bu lông.",
    "Some diaphragms interchange with Almatec, Verder and Dellmeco pumps.": "Một số màng lắp lẫn với bơm Almatec, Verder và Dellmeco.",
    "Catalogue covers beaded, integrated-piston and bolted designs.": "Catalogue gồm các kiểu có gờ làm kín, piston liền khối và bắt bu lông.",
    "Some diaphragms interchange with Almatec, Tapflo, Dellmeco and Warren Rupp.": "Một số màng lắp lẫn với Almatec, Tapflo, Dellmeco và Warren Rupp.",
    "Some models require conversion parts; Pure models do not.": "Một số model cần chi tiết chuyển đổi; các model Pure thì không.",
    "New designs use an outer sealing bead; older designs use combined configurations.": "Kiểu mới dùng gờ làm kín vành ngoài; kiểu cũ dùng cấu hình kết hợp.",
    "Some diaphragms interchange with Wilden and other listed models.": "Một số màng lắp lẫn với Wilden và các model khác trong danh sách.",
    "Conversion from Teflon-fitted configurations may require shaft, piston and washer parts.": "Chuyển từ cấu hình lắp màng Teflon có thể cần thêm trục, piston và vòng đệm.",
    "Most designs use flange/bolt construction; catalogue also includes beaded and 100% PTFE configurations.": "Đa số kiểu dùng mặt bích / bu lông; catalogue cũng có kiểu gờ làm kín và kiểu 100% PTFE.",
    "Catalogue lists interchange relationships by model.": "Catalogue liệt kê khả năng lắp lẫn theo từng model.",
    "Only SB3 and SB4 are identified as requiring conversion kits.": "Chỉ SB3 và SB4 được ghi là cần bộ chuyển đổi.",
    "Outer sealing bead design with published interchange notes.": "Kiểu gờ làm kín vành ngoài, có ghi chú lắp lẫn.",
    "X2 through X15 require conversion kits; X1 series and HP250 do not.": "Từ X2 đến X15 cần bộ chuyển đổi; dòng X1 và HP250 thì không.",
    "PA0221 is for plastic pumps versus PA0075 for metallic pumps; PA0315 has the outer lip trimmed, while PA0052 is specified if the lip does not interfere with installation.": "PA0221 dùng cho bơm nhựa, PA0075 cho bơm kim loại; PA0315 đã cắt mép ngoài, còn PA0052 dùng khi mép không vướng khi lắp.",
    "Catalogue distinguishes exact design, 100% PTFE and newer NDP limitations.": "Catalogue phân biệt kiểu thay thế đúng thiết kế, kiểu 100% PTFE và các hạn chế của dòng NDP mới.",
    "Interchange notes include Iwaki, Iwata, Hethon, Graymills and Johnson.": "Ghi chú lắp lẫn gồm Iwaki, Iwata, Hethon, Graymills và Johnson.",
    "NDP20 through NDP80 require conversion kits; NDP5 and NDP15 do not.": "Từ NDP20 đến NDP80 cần bộ chuyển đổi; NDP5 và NDP15 thì không.",
    "PA0321 is identified for nonmetallic pumps; PTFE overlay notes are retained in the literal tables.": "PA0321 dùng cho bơm phi kim loại; có ghi chú riêng về lớp phủ PTFE.",
    "One object represents one published logical product/order row.": "Mỗi dòng là một dòng đặt hàng trong catalogue.",
    "Model text split across printed lines is joined into the model field; backing-code continuations are joined to the corresponding backing field.": "Tên model và mã lót in xuống nhiều dòng đã được ghép lại.",
    "Header, footnote and dimension rows are excluded from ordering rows.": "Bảng tra không gồm dòng tiêu đề, chú thích và dòng kích thước.",
    "PA-prefixed codes identify industrial ONE-UP configurations; GY-prefixed codes identify FDA-compliant GYLON ONE-UP configurations as stated by the catalogue.": "Mã PA… là ONE-UP công nghiệp; mã GY… là GYLON ONE-UP đạt FDA.",
    "Call Garlock, N/A and TBD are retained literally and are not converted into inferred availability.": "Ô \"Liên hệ Garlock\", \"N/A\", \"Chưa xác định\": chưa có mã công bố, không có nghĩa là có sẵn hàng."
  }
};
})(typeof window!=='undefined'?window:globalThis);
