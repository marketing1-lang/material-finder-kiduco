(function(root){'use strict';
root.STEEL_EQUIPMENT_DATA={
  "version": "2026-11-20-database",
  "generated_from": "database/catalogs/steel/steel-equipment/products.json",
  "products": [
    {
      "id": "vuhz-electromagnetic-mold-level-measuring-system",
      "name": "VUHŽ Electromagnetic Mold Level Measuring System",
      "brand": "VUHŽ",
      "model": "MLM System",
      "description": "Hệ thống đo mức thép lỏng bằng nguyên lý điện từ cho khuôn máy đúc liên tục slab, thin slab, bloom và beam blank.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "area": "continuous-casting",
      "supply_type": "catalogue-table",
      "size_table": {
        "page": 11,
        "source_format": "",
        "columns": [
          "Điều kiện khuôn",
          "Dải đo điển hình [mm] tính từ mép trên tấm khuôn đồng xuống:",
          "Dải danh nghĩa [mm] khuyến nghị cho điều khiển mức khuôn tự động:",
          "Mức khuôn tối thiểu có thể hiển thị gần đúng (chỉ dùng cho tự khởi động):"
        ],
        "rows": [
          {
            "size": "Slab tối thiểu 100 x 600 mm hoặc bloom tối thiểu 260 x 350 mm",
            "values": {
              "Dải đo điển hình [mm] tính từ mép trên tấm khuôn đồng xuống:": "20 to 180 mm",
              "Dải danh nghĩa [mm] khuyến nghị cho điều khiển mức khuôn tự động:": "60 to 100 mm",
              "Mức khuôn tối thiểu có thể hiển thị gần đúng (chỉ dùng cho tự khởi động):": "220 mm"
            }
          },
          {
            "size": "Bloom tối thiểu 200 x 200 mm",
            "values": {
              "Dải đo điển hình [mm] tính từ mép trên tấm khuôn đồng xuống:": "0 to 120 mm",
              "Dải danh nghĩa [mm] khuyến nghị cho điều khiển mức khuôn tự động:": "40 to 60 mm",
              "Mức khuôn tối thiểu có thể hiển thị gần đúng (chỉ dùng cho tự khởi động):": "140 mm"
            }
          }
        ]
      },
      "size_table_note": "",
      "workshop_capabilities": null,
      "conflicts": [
        "Nguồn hãng ghi khác nhau cho dải đo › khuôn slab ≥ 100 × 600 mm hoặc bloom ≥ 260 × 350 mm › dải đo điển hình: 20–160 mm⟦cite|https://vuhz.cz/images/prospekty/equipment.pdf|2⟧ và 20–180 mm⟦cite|https://vuhz.cz/images/prospekty/mold_level.pdf|11⟧; cần VUHŽ xác nhận trước khi chọn."
      ],
      "notes": [
        "Chỉ nhập các thông số ánh xạ rõ trong brochure; không tái dựng các dòng bảng có thứ tự trích xuất mơ hồ."
      ],
      "applications": [
        "Máy đúc liên tục slab",
        "Máy đúc liên tục thin slab",
        "Máy đúc bloom",
        "Máy đúc beam blank"
      ],
      "spec": {
        "measurement_principle": "Điện từ",
        "evaluation_units": [
          "SH-D",
          "3SH-D"
        ],
        "evaluation_unit_signal_options": {
          "SH-D": {
            "signal_count": 1,
            "signals": [
              "Mức thép trong khuôn"
            ]
          },
          "3SH-D": {
            "signal_count": 3,
            "signals": [
              "Mức khuôn dùng cho điều khiển",
              "Mức cục bộ bên trái ống rót ngập (SEN)",
              "Mức cục bộ bên phải ống rót ngập (SEN)"
            ]
          }
        },
        "response_time_s": {
          "min": 0.1,
          "max": 2.5
        },
        "signal_standard_deviation_mm": "< ±0.5",
        "measurement_ranges": {
          "slab_min_100x600_or_bloom_min_260x350_mm": {
            "typical_mm_by_source": [
              {
                "min": 20,
                "max": 160,
                "source": "equipment.pdf",
                "page": 2,
                "revision": "11/2023"
              },
              {
                "min": 20,
                "max": 180,
                "source": "mold_level.pdf",
                "page": 11,
                "revision": "11/2023"
              }
            ],
            "nominal_control_mm": {
              "min": 60,
              "max": 100
            },
            "approximate_minimum_for_autostart_mm": 220
          },
          "bloom_min_200x200_mm": {
            "typical_mm": {
              "min": 0,
              "max": 120
            },
            "nominal_control_mm": {
              "min": 40,
              "max": 60
            },
            "approximate_minimum_for_autostart_mm": 140
          }
        },
        "linearity_percent_of_measuring_range": "±3",
        "long_term_stability": {
          "duration_h": 8,
          "reference_level_mm": 80,
          "max_drift_mm": "±5"
        },
        "measurement_accuracy": {
          "reference_level_mm": 80,
          "short_term_output_fluctuation": "< ±1% dải đo"
        },
        "temperature_influence": "Đã gồm trong độ ổn định dài hạn",
        "electromagnetic_sensors": {
          "minimum_mold_size_mm": {
            "slab": [
              100,
              600
            ],
            "bloom": [
              180,
              180
            ]
          },
          "sensor_cable_length_max_m": 15,
          "split_sensor_and_intermediate_cable_option": true,
          "construction_basis": "Theo yêu cầu và điều kiện thực tế của khách hàng",
          "body_material": "Khối liền bằng thép không gỉ chịu nhiệt",
          "short_time_overflow_protection": "Làm mát bằng nước hiệu quả",
          "assemblies": [
            {
              "component": "Cảm biến slab kèm cáp 3 m",
              "dimensions_mm": [
                63,
                150,
                570
              ],
              "approximate_mass_kg": 30
            },
            {
              "component": "Nắp che cảm biến slab",
              "dimensions_mm": [
                83.5,
                220,
                590
              ],
              "mass_kg": 19
            },
            {
              "component": "Một cảm biến bloom",
              "minimum_dimensions_mm": [
                63,
                150,
                260
              ],
              "approximate_mass_kg": 15
            }
          ],
          "relative_humidity_percent": 100
        },
        "evaluation_unit_sh_d": {
          "power_supply": "1 / N / PE AC 110–240 V, 50/60 Hz, 150 VA",
          "excess_voltage_category": "II (IEC 664)",
          "dimensions_mm": [
            550,
            360,
            220
          ],
          "mass_kg": 21,
          "protection": "IP65",
          "ambient_temperature_c": {
            "min": 0,
            "max": 60
          },
          "relative_humidity_percent": 90,
          "humidity_condition": "Không ngưng tụ",
          "communication": [
            "Profibus DP",
            "EtherNet/IP",
            "Nối dây cứng qua giao diện SH-DI"
          ],
          "analog_output": {
            "signal": "Mức khuôn tổng thể",
            "current_ma": "4–20",
            "reference_period_ms": 20
          },
          "analog_inputs": [
            "Bộ chuyển đổi dòng EMBR",
            "Bộ chuyển đổi dòng MEMS"
          ],
          "digital_inputs": [
            "DI1 — dao động khuôn",
            "DI2 — dự phòng"
          ]
        },
        "measurement_characteristics": [
          "Đo đúng mức thép lỏng, không phụ thuộc chiều dày xỉ hay bột đúc",
          "Đặc tính không phụ thuộc mác thép",
          "Đầu dò slab đo mức tổng thể trong khoảng ±300 mm quanh trục cảm biến",
          "Đầu dò bloom đo gần hai thành khuôn đối diện",
          "Tín hiệu dùng được để tự khởi động đúc"
        ],
        "diagnostics": [
          "Kiểm tra liên tục điện trở tiếp xúc của đầu nối",
          "Đo điện trở rò của cảm biến và cáp trung gian khi chạy AUTOSET",
          "TỰ KIỂM TRA phần điện tử của đầu dò"
        ],
        "automatic_functions": [
          "PLC tự khởi tạo AUTOSET",
          "Hiệu chuẩn điểm không từ xa trước khi đúc"
        ],
        "interference_compensation": [
          "Tấm khuôn hẹp của khuôn slab hoặc slab mỏng",
          "Thùng trung gian dịch chuyển đứng khi khe hở nắp cảm biến dưới 200 mm",
          "Sóng bề mặt thép lỏng trong khuôn slab",
          "Ảnh hưởng của EMBR hoặc MEMS",
          "Thao tác dụng cụ kim loại hoặc thép lỏng bắn gần một cuộn đo"
        ],
        "installation_conditions": [
          "Cảm biến được cố định đúng trên mặt khuôn",
          "Không dùng dụng cụ sắt từ gần cảm biến khi đang điều khiển tự động",
          "Không có thép bắn gần cuộn cảm biến",
          "Lưu lượng nước làm mát đủ theo yêu cầu kỹ thuật",
          "Cảm biến ở tình trạng cơ khí tốt",
          "Pha sắt từ dưới 1% gần cảm biến khi dùng MEMS, khuôn FC hoặc EMBR"
        ],
        "caster_configurations": [
          "Một cảm biến cho máy đúc slab",
          "Cặp cảm biến cho máy đúc slab hoặc slab mỏng",
          "Cặp cảm biến cho máy đúc bloom khuôn chữ nhật",
          "Cặp cảm biến cho máy đúc bloom khuôn tròn",
          "Cặp cảm biến cho máy đúc phôi dầm (beam blank)"
        ],
        "configuration_schematic_interfaces": {
          "pages": [
            6,
            7,
            8,
            9,
            10
          ],
          "cooling_water_connection": "R1/2",
          "overpressure_protection": {
            "pressure": "0,01÷0,03 MPa (0,1÷0,3 bar)",
            "connection": "G1/4"
          },
          "service_interface": "SH-DS — Bảo trì (USB)",
          "optional_user_interface": "SH-DI — Vào/ra tương tự / vào/ra số",
          "standard_signal": "Dao động khuôn",
          "optional_signal": "Tín hiệu EMS / EMBR",
          "outputs": [
            "Truyền thông PLC",
            "Analogue Output (4÷20mA)"
          ]
        }
      },
      "image": "assets/steel-equipment/vuhz-electromagnetic-mold-level-measuring-system.webp",
      "sources": [
        {
          "title": "VUHŽ Equipment for Continuous Casting and Metallurgy — MLM Overview",
          "url": "https://vuhz.cz/images/prospekty/equipment.pdf",
          "page": 2,
          "notes": "Nguồn này ghi dải đo điển hình 20 to 160 mm cho slab/bloom lớn; giữ song song với 20 to 180 mm trong catalogue MLM."
        },
        {
          "title": "VUHŽ Mold Level Measuring System — Measurement Performance",
          "url": "https://vuhz.cz/images/prospekty/mold_level.pdf",
          "page": 2,
          "notes": ""
        },
        {
          "title": "VUHŽ Mold Level Measuring System — System Variants",
          "url": "https://vuhz.cz/images/prospekty/mold_level.pdf",
          "page": 3,
          "notes": ""
        },
        {
          "title": "VUHŽ Mold Level Measuring System — Conditions for Performance",
          "url": "https://vuhz.cz/images/prospekty/mold_level.pdf",
          "page": 4,
          "notes": ""
        },
        {
          "title": "VUHŽ Mold Level Measuring System — Slab Caster Sensor",
          "url": "https://vuhz.cz/images/prospekty/mold_level.pdf",
          "page": 6,
          "notes": ""
        },
        {
          "title": "VUHŽ Mold Level Measuring System — Slab and Thin-Slab Sensor Pair",
          "url": "https://vuhz.cz/images/prospekty/mold_level.pdf",
          "page": 7,
          "notes": ""
        },
        {
          "title": "VUHŽ Mold Level Measuring System — Rectangular Bloom Sensor Pair",
          "url": "https://vuhz.cz/images/prospekty/mold_level.pdf",
          "page": 8,
          "notes": ""
        },
        {
          "title": "VUHŽ Mold Level Measuring System — Round Bloom Sensor Pair",
          "url": "https://vuhz.cz/images/prospekty/mold_level.pdf",
          "page": 9,
          "notes": ""
        },
        {
          "title": "VUHŽ Mold Level Measuring System — Beam-Blank Sensor Pair",
          "url": "https://vuhz.cz/images/prospekty/mold_level.pdf",
          "page": 10,
          "notes": ""
        },
        {
          "title": "VUHŽ Mold Level Measuring System — Evaluation Unit SH-D",
          "url": "https://vuhz.cz/images/prospekty/mold_level.pdf",
          "page": 11,
          "notes": ""
        },
        {
          "title": "VUHŽ Mold Level Measurement — General",
          "url": "https://vuhz.cz/en/equipment-for-ccm/assortment/level-measurement/general",
          "page": null,
          "notes": "Nguồn cho kết cấu thân cảm biến và bảo vệ khi tràn thép ngắn hạn."
        }
      ],
      "updated_at": "2026-11-20"
    },
    {
      "id": "vuhz-stopper-rod-drive",
      "name": "VUHŽ Stopper Rod Drive",
      "brand": "VUHŽ",
      "model": "Stopper Rod Drive",
      "description": "Cơ cấu truyền động vận hành stopper mechanism trên máy đúc liên tục.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "area": "continuous-casting",
      "supply_type": "catalogue-table",
      "size_table": {
        "page": 3,
        "source_format": "Bảng đọc từ ảnh scan",
        "columns": [
          "Tốc độ định mức",
          "Điện áp AC danh định",
          "Mô-men định mức",
          "Dòng AC định mức",
          "Mô-men cực đại động cơ",
          "Dòng cực đại động cơ",
          "Nhiệt độ cực đại động cơ",
          "Lực liên tục định mức",
          "Lực đỉnh",
          "Tốc độ danh định",
          "Hành trình",
          "Cấp bảo vệ",
          "Dải nhiệt độ môi trường",
          "Công suất",
          "Khối lượng",
          "Bước vít me bi",
          "Đường kính vít me bi"
        ],
        "rows": [
          {
            "size": "VUN4-0750/10",
            "values": {
              "Tốc độ định mức": "3000 min⁻¹",
              "Điện áp AC danh định": "380 V",
              "Mô-men định mức": "6,1 Nm",
              "Dòng AC định mức": "5,14 A",
              "Mô-men cực đại động cơ": "22,5 Nm",
              "Dòng cực đại động cơ": "22,35 A",
              "Nhiệt độ cực đại động cơ": "145 °C",
              "Lực liên tục định mức": "3 756 N",
              "Lực đỉnh": "10 000 N",
              "Tốc độ danh định": "500 mm/s",
              "Hành trình": "120 mm",
              "Cấp bảo vệ": "IP 64",
              "Dải nhiệt độ môi trường": "-20 ÷ +90 °C",
              "Công suất": "1,91 kW",
              "Khối lượng": "16 kg",
              "Bước vít me bi": "10 mm/vòng",
              "Đường kính vít me bi": "20 mm"
            }
          },
          {
            "size": "VUN4-0750/5",
            "values": {
              "Tốc độ định mức": "3000 min⁻¹",
              "Điện áp AC danh định": "380 V",
              "Mô-men định mức": "6,1 Nm",
              "Dòng AC định mức": "5,14 A",
              "Mô-men cực đại động cơ": "22,5 Nm",
              "Dòng cực đại động cơ": "22,35 A",
              "Nhiệt độ cực đại động cơ": "145 °C",
              "Lực liên tục định mức": "7 512 N",
              "Lực đỉnh": "10 000 N",
              "Tốc độ danh định": "250 mm/s",
              "Hành trình": "120 mm",
              "Cấp bảo vệ": "IP 64",
              "Dải nhiệt độ môi trường": "-20 ÷ +90 °C",
              "Công suất": "1,91 kW",
              "Khối lượng": "16 kg",
              "Bước vít me bi": "5 mm/vòng",
              "Đường kính vít me bi": "20 mm"
            }
          },
          {
            "size": "VUN4-0960/5",
            "values": {
              "Tốc độ định mức": "3000 min⁻¹",
              "Điện áp AC danh định": "380 V",
              "Mô-men định mức": "7,7 Nm",
              "Dòng AC định mức": "6,0 A",
              "Mô-men cực đại động cơ": "29,0 Nm",
              "Dòng cực đại động cơ": "27,0 A",
              "Nhiệt độ cực đại động cơ": "145 °C",
              "Lực liên tục định mức": "9 483 N",
              "Lực đỉnh": "13 400 N",
              "Tốc độ danh định": "250 mm/s",
              "Hành trình": "120 mm",
              "Cấp bảo vệ": "IP 64",
              "Dải nhiệt độ môi trường": "-20 ÷ +90 °C",
              "Công suất": "2,43 kW",
              "Khối lượng": "16,5 kg",
              "Bước vít me bi": "5 mm/vòng",
              "Đường kính vít me bi": "20 mm"
            }
          },
          {
            "size": "VUN4-1130/5",
            "values": {
              "Tốc độ định mức": "3000 min⁻¹",
              "Điện áp AC danh định": "380 V",
              "Mô-men định mức": "8,8 Nm",
              "Dòng AC định mức": "7,4 A",
              "Mô-men cực đại động cơ": "34,0 Nm",
              "Dòng cực đại động cơ": "28,0 A",
              "Nhiệt độ cực đại động cơ": "145 °C",
              "Lực liên tục định mức": "10 837 N",
              "Lực đỉnh": "32 740 N",
              "Tốc độ danh định": "250 mm/s",
              "Hành trình": "120 mm",
              "Cấp bảo vệ": "IP 64",
              "Dải nhiệt độ môi trường": "-20 ÷ +90 °C",
              "Công suất": "2,76 kW",
              "Khối lượng": "17,0 kg",
              "Bước vít me bi": "5 mm/vòng",
              "Đường kính vít me bi": "20 mm"
            }
          }
        ]
      },
      "size_table_note": "",
      "workshop_capabilities": null,
      "conflicts": [],
      "notes": [
        "Bốn kiểu VUN4 giữ nguyên toàn bộ cột thông số theo bảng trang 3; chỉ ánh xạ các kích thước hình vẽ có nhãn rõ, cấu hình kết nối stopper vẫn theo yêu cầu khách hàng."
      ],
      "applications": [
        "Máy đúc liên tục"
      ],
      "spec": {
        "motor_type": "Không chổi than",
        "positioning_precision_mm": "±0.01",
        "self_locking": false,
        "manual_movement_force": "Thấp",
        "feedback_options": [
          "Tuyệt đối",
          "Tương đối"
        ],
        "inverter_options": [
          "Kollmorgen S700",
          "Kollmorgen AKD",
          "Siemens"
        ],
        "features": [
          "Động cơ không chổi than",
          "Khối lượng nhẹ",
          "Tùy chọn bo nhận dạng và hộp điều khiển",
          "Kết nối cơ cấu stopper theo yêu cầu khách hàng",
          "Điện trở nhiệt",
          "Chi phí bảo trì thấp",
          "Thân nhôm đặc biệt giúp tản nhiệt"
        ],
        "components": [
          "Cần piston với vít me bi và đai ốc",
          "Động cơ",
          "Hộp điều khiển — tùy chọn",
          "Phản hồi vị trí",
          "Đầu nối Harting kèm bo nhận dạng",
          "Bu lông lắp phía trên",
          "Lắp phía dưới",
          "Kẹp cơ cấu chấp hành — tùy chọn"
        ],
        "drawing_dimensions_mm": {
          "retracted_piston_length": {
            "min": 698,
            "max": 728
          },
          "stroke": 120,
          "fixing_pin_diameter": 25
        },
        "summary_ranges": {
          "rated_torque_nm": {
            "min": 6.1,
            "max": 8.8
          },
          "continuous_force_n": {
            "min": 3756,
            "max": 10837
          },
          "peak_force_n": {
            "min": 10000,
            "max": 32740
          },
          "nominal_speed_mm_s": {
            "min": 250,
            "max": 500
          },
          "power_kw": {
            "min": 1.91,
            "max": 2.76
          },
          "weight_kg": {
            "min": 16,
            "max": 17
          }
        }
      },
      "image": "assets/steel-equipment/vuhz-stopper-rod-drive.webp",
      "sources": [
        {
          "title": "VUHŽ Stopper Rod Drive — Features, Components and Outline",
          "url": "https://vuhz.cz/images/prospekty/stopper.pdf",
          "page": 2,
          "notes": "Đọc từ ảnh scan trang PDF 2."
        },
        {
          "title": "VUHŽ Stopper Rod Drive — VUN4 Technical Table",
          "url": "https://vuhz.cz/images/prospekty/stopper.pdf",
          "page": 3,
          "notes": "Đọc từ ảnh scan trang PDF 3."
        },
        {
          "title": "VUHŽ Equipment for Continuous Casting and Metallurgy",
          "url": "https://vuhz.cz/images/prospekty/equipment.pdf",
          "page": 2,
          "notes": ""
        }
      ],
      "updated_at": "2026-11-20"
    },
    {
      "id": "vuhz-wire-and-cored-wire-feeders",
      "name": "VUHŽ Wire and Cored Wire Feeders",
      "brand": "VUHŽ",
      "model": "Wire Feeders",
      "description": "Bộ cấp dây cho khử oxy chính xác bằng dây nhôm và cấp các loại cored wire vào thép hoặc gang.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "area": "metal-treatment",
      "supply_type": "published-ranges",
      "size_table": null,
      "size_table_note": "Catalogue không công bố bảng theo cỡ/model; chỉ công bố dải đường kính, số strand và phụ kiện.",
      "workshop_capabilities": null,
      "conflicts": [
        "Ba nguồn hãng khác nhau: trang foundry nêu 1–2 strand, trang steelworks nêu 2–6 strand, brochure 11/2023 nêu 1–6 strand; cần VUHŽ xác nhận cấu hình cung cấp hiện hành."
      ],
      "notes": [],
      "applications": [
        "Khử oxy bằng dây nhôm",
        "Bổ sung chất khử oxy",
        "Bổ sung chất biến tính",
        "Bổ sung nguyên tố hợp kim"
      ],
      "spec": {
        "production_since": 1986,
        "wire_diameter_mm": {
          "min": 8,
          "max": 16
        },
        "strands_foundries_web": {
          "min": 1,
          "max": 2
        },
        "strands_steelworks_web": {
          "min": 2,
          "max": 6
        },
        "strands_brochure_2023": {
          "min": 1,
          "max": 6
        },
        "control_options": [
          "PLC từ xa",
          "Máy tính"
        ],
        "installation_locations": [
          "Thùng trung gian (tundish)",
          "Máy đúc liên tục",
          "Thùng rót (ladle)",
          "Dây chuyền rót tự động"
        ],
        "accessories": [
          "Ống cấp dây dạng ống lồng, có loại làm mát bằng nước",
          "Ống dẫn vào và ra có con lăn dẫn hướng",
          "Phát hiện hết dây bằng điện tử",
          "Thiết bị cắt thủy lực hoặc khí nén",
          "Điều khiển từ xa từ PLC cấp trên hoặc máy tính"
        ],
        "services": [
          "Sửa chữa",
          "Cải tạo",
          "Cung cấp phụ tùng"
        ]
      },
      "image": "assets/steel-equipment/vuhz-wire-and-cored-wire-feeders.webp",
      "sources": [
        {
          "title": "VUHŽ Wire Feeders — Foundries",
          "url": "https://www.vuhz.cz/en/single-purpose-machines/sortiment/foundries/wire-feeders",
          "page": null,
          "notes": "Trang foundry nêu một hoặc hai strand."
        },
        {
          "title": "VUHŽ Wire Feeders — Steelworks",
          "url": "https://www.vuhz.cz/en/single-purpose-machines/sortiment/steelworks/wire-feeders",
          "page": null,
          "notes": "Trang steelworks nêu hai đến sáu strand."
        },
        {
          "title": "VUHŽ Wire Feeders and Treatment Stations — Inlet and Outlet Guide Tubes",
          "url": "https://vuhz.cz/images/prospekty/podavace.pdf",
          "page": 2,
          "notes": "Bản tiếng Séc nêu ống dẫn có con lăn ở cả đầu vào và đầu ra."
        },
        {
          "title": "VUHŽ Wire Feeders and Treatment Stations",
          "url": "https://vuhz.cz/images/prospekty/podavace.pdf",
          "page": 3,
          "notes": "Brochure nêu một đến sáu strand."
        }
      ],
      "updated_at": "2026-11-20"
    },
    {
      "id": "vuhz-mawis-treatment-station",
      "name": "VUHŽ MAWIS Treatment Station",
      "brand": "VUHŽ",
      "model": "MAWIS",
      "description": "Trạm Magnesium Wire Injection System sản xuất gang cầu theo mẻ bằng cách phun cored wire vào thùng rót trong buồng kín có hút khí.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "area": "metal-treatment",
      "supply_type": "project-specific",
      "size_table": null,
      "size_table_note": "Catalogue không công bố bảng theo cỡ; kích thước trạm phụ thuộc khối lượng gang xử lý trong thùng rót.",
      "workshop_capabilities": null,
      "conflicts": [],
      "notes": [
        "Kích thước trạm phụ thuộc khối lượng gang xử lý trong thùng rót; nguồn không công bố dải chuẩn."
      ],
      "applications": [
        "Sản xuất gang cầu trong thùng rót"
      ],
      "spec": {
        "acronym": "Hệ thống phun dây magie",
        "process": "Phun dây lõi",
        "operation": "Theo mẻ",
        "process_chamber": "Kín và có hút khí",
        "control": "PLC tính lượng dây lõi cần phun",
        "treated_material": "Gang cầu trong thùng rót",
        "fume_handling": "Khói phản ứng được hút ra và giữ lại trong bộ lọc hiệu suất cao",
        "station_dimension_basis": "Khối lượng gang được xử lý trong thùng rót",
        "benefits": [
          "Tiết kiệm",
          "Chính xác",
          "Lặp lại được",
          "Thân thiện môi trường"
        ],
        "design_basis": "Theo nhu cầu và điều kiện riêng của khách hàng"
      },
      "image": "assets/steel-equipment/vuhz-mawis-treatment-station.webp",
      "sources": [
        {
          "title": "VUHŽ MAWIS Treatment Station",
          "url": "https://www.vuhz.cz/en/single-purpose-machines/sortiment/foundries/treatment-station",
          "page": null,
          "notes": ""
        },
        {
          "title": "VUHŽ Wire Feeders and Treatment Stations",
          "url": "https://vuhz.cz/images/prospekty/podavace.pdf",
          "page": 3,
          "notes": ""
        }
      ],
      "updated_at": "2026-11-20"
    },
    {
      "id": "vuhz-purging-plug-testing-equipment",
      "name": "VUHŽ Purging Plug Testing Equipment",
      "brand": "VUHŽ",
      "model": "Purging Plug Testing",
      "description": "Thiết bị kiểm tra purging plug cho các cơ sở luyện kim và đúc.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "area": "metal-treatment",
      "supply_type": "project-specific",
      "size_table": null,
      "size_table_note": "Catalogue và trang hãng không công bố bảng theo cỡ, áp suất, lưu lượng hoặc giới hạn thử.",
      "workshop_capabilities": null,
      "conflicts": [],
      "notes": [
        "Nguồn công khai xác nhận thiết bị thử độ thấm purging plug nhưng không công bố model, dải áp suất, lưu lượng hoặc giới hạn đạt/không đạt."
      ],
      "applications": [
        "Nhà máy thép",
        "Xưởng đúc kim loại đen",
        "Xưởng đúc kim loại màu"
      ],
      "spec": {
        "test_object": "Gạch thổi khí xốp (purging plug)",
        "measured_property": "Độ thấm khí",
        "design_basis": "Theo yêu cầu khách hàng",
        "optional_superior_control_system_connection": true,
        "standard_test_limits_published": false
      },
      "image": null,
      "sources": [
        {
          "title": "VUHŽ Equipment for Continuous Casting and Metallurgy",
          "url": "https://vuhz.cz/images/prospekty/equipment.pdf",
          "page": 2,
          "notes": ""
        },
        {
          "title": "VUHŽ Gas Regulation Systems",
          "url": "https://www.vuhz.cz/en/single-purpose-machines/sortiment/steelworks/gas-regulation-systems",
          "page": null,
          "notes": "Trang hãng nêu test equipment for porous plug permeability và khả năng kết nối hệ điều khiển cấp trên."
        }
      ],
      "updated_at": "2026-11-20"
    },
    {
      "id": "vuhz-gas-regulation-control-systems",
      "name": "VUHŽ Gas Regulation and Control Systems",
      "brand": "VUHŽ",
      "model": "Gas Regulation and Control",
      "description": "Hệ thống điều chỉnh và kiểm soát khí cho nhà máy thép và xưởng đúc.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "area": "metal-treatment",
      "supply_type": "project-specific",
      "size_table": null,
      "size_table_note": "Catalogue và trang hãng không công bố bảng theo cỡ, dải áp suất hoặc lưu lượng.",
      "workshop_capabilities": null,
      "conflicts": [],
      "notes": [
        "Trang hãng xác nhận bảo vệ dòng thép bằng argon và các chức năng điều tiết, chẩn đoán, truyền thông do PLC Siemens thực hiện; không công bố giới hạn áp suất hoặc lưu lượng chuẩn."
      ],
      "applications": [
        "Nhà máy thép",
        "Xưởng đúc kim loại đen",
        "Xưởng đúc kim loại màu"
      ],
      "spec": {
        "design_basis": "Thiết kế riêng theo yêu cầu khách hàng",
        "protection_gas": "Argon",
        "control_architecture": "Siemens PLC",
        "flow_meter": {
          "type": "Điện tử chính xác",
          "principle": "Lưu lượng khối lượng"
        },
        "systems": [
          "Điều tiết và điều khiển thổi khí trơ cho lò EAF, EIF và BOF",
          "Điều khiển lưu lượng khí trơ cho thùng rót và thùng trung gian, có khớp nối nhanh tự động",
          "Bảo vệ dòng thép bằng argon nhiều mạch giữa thùng rót, thùng trung gian và khuôn máy đúc liên tục"
        ],
        "functions": [
          "Điều tiết",
          "Chẩn đoán",
          "Truyền thông"
        ],
        "optional_superior_control_system_connection": true
      },
      "image": "assets/steel-equipment/vuhz-gas-regulation-control-systems.webp",
      "sources": [
        {
          "title": "VUHŽ Equipment for Continuous Casting and Metallurgy",
          "url": "https://vuhz.cz/images/prospekty/equipment.pdf",
          "page": 2,
          "notes": ""
        },
        {
          "title": "VUHŽ Gas Regulation Systems",
          "url": "https://www.vuhz.cz/en/single-purpose-machines/sortiment/steelworks/gas-regulation-systems",
          "page": null,
          "notes": ""
        }
      ],
      "updated_at": "2026-11-20"
    },
    {
      "id": "vuhz-roller-conveyors-rolling-mills",
      "name": "VUHŽ Roller Conveyors for Rolling Mills",
      "brand": "VUHŽ",
      "model": "Roller Conveyors",
      "description": "Băng con lăn chế tạo theo yêu cầu cho dây chuyền cán.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "area": "rolling",
      "supply_type": "project-specific",
      "size_table": null,
      "size_table_note": "Catalogue không công bố bảng theo cỡ hoặc dải kích thước; thiết bị được thiết kế theo từng yêu cầu.",
      "workshop_capabilities": null,
      "conflicts": [],
      "notes": [
        "Thiết kế theo tài liệu của VUHŽ hoặc tài liệu do khách hàng cung cấp; nguồn không nêu dải kích thước."
      ],
      "applications": [
        "Nhà máy cán"
      ],
      "spec": {
        "design_basis": "Theo yêu cầu khách hàng",
        "machine_type": "Máy chuyên dụng",
        "design_documentation": [
          "VUHŽ own design",
          "Tài liệu do khách hàng cung cấp"
        ],
        "parameter_customization": true,
        "lifecycle_services": [
          "Sửa chữa",
          "Hiện đại hóa"
        ],
        "standard_dimensional_range_published": false
      },
      "image": null,
      "sources": [
        {
          "title": "VUHŽ Tool Shop",
          "url": "https://www.vuhz.cz/images/prospekty/nastrojarna.pdf",
          "page": 3,
          "notes": ""
        },
        {
          "title": "VUHŽ Single Purpose Machines",
          "url": "https://www.vuhz.cz/en/single-purpose-machines",
          "page": null,
          "notes": ""
        }
      ],
      "updated_at": "2026-11-20"
    },
    {
      "id": "vuhz-cooling-beds-rolling-mills",
      "name": "VUHŽ Cooling Beds for Rolling Mills",
      "brand": "VUHŽ",
      "model": "Cooling Beds",
      "description": "Giàn nguội chế tạo theo yêu cầu cho dây chuyền cán.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "area": "rolling",
      "supply_type": "project-specific",
      "size_table": null,
      "size_table_note": "Catalogue không công bố bảng theo cỡ hoặc dải kích thước; thiết bị được thiết kế theo từng yêu cầu.",
      "workshop_capabilities": null,
      "conflicts": [],
      "notes": [
        "Thiết kế theo tài liệu của VUHŽ hoặc tài liệu do khách hàng cung cấp; nguồn không nêu dải kích thước."
      ],
      "applications": [
        "Nhà máy cán"
      ],
      "spec": {
        "design_basis": "Theo yêu cầu khách hàng",
        "machine_type": "Máy chuyên dụng",
        "design_documentation": [
          "VUHŽ own design",
          "Tài liệu do khách hàng cung cấp"
        ],
        "parameter_customization": true,
        "lifecycle_services": [
          "Sửa chữa",
          "Hiện đại hóa"
        ],
        "standard_dimensional_range_published": false
      },
      "image": null,
      "sources": [
        {
          "title": "VUHŽ Tool Shop",
          "url": "https://www.vuhz.cz/images/prospekty/nastrojarna.pdf",
          "page": 3,
          "notes": ""
        },
        {
          "title": "VUHŽ Single Purpose Machines",
          "url": "https://www.vuhz.cz/en/single-purpose-machines",
          "page": null,
          "notes": ""
        }
      ],
      "updated_at": "2026-11-20"
    },
    {
      "id": "vuhz-special-rolled-sections",
      "name": "VUHŽ Special Rolled Sections",
      "brand": "VUHŽ",
      "model": "Special Rolled Sections",
      "description": "Profile thép cán nóng đặc biệt có độ chính xác kích thước cao, dùng làm bán thành phẩm để gia công hoặc tạo hình tiếp.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "area": "rolling",
      "supply_type": "published-ranges",
      "size_table": null,
      "size_table_note": "Catalogue không công bố bảng theo cỡ/mã đặt hàng; trang 3 là biểu đồ khả năng định hướng với các tiết diện minh họa không có mã sản phẩm.",
      "workshop_capabilities": null,
      "conflicts": [
        "Nguồn hãng mâu thuẫn: trang web hiện tại nêu tối đa 250 kg, brochure 11/2023 nêu tối đa 350 kg; cần VUHŽ xác nhận trước khi chọn hàng."
      ],
      "notes": [
        "VUHŽ nêu các giới hạn sản xuất là giá trị định hướng và phụ thuộc hình dạng yêu cầu."
      ],
      "applications": [
        "Bán thành phẩm gia công cơ khí",
        "Bán thành phẩm tạo hình"
      ],
      "spec": {
        "meter_mass_kg_per_m": {
          "min": 3,
          "max": 30
        },
        "meter_mass_by_agreement_kg_per_m": {
          "min": 1.5,
          "max": 30
        },
        "max_piece_mass_current_web_kg": 250,
        "max_piece_mass_brochure_2023_kg": 350,
        "max_section_width_mm": 160,
        "min_section_thickness_mm": 4,
        "straightened_rod_length_mm": {
          "min": 3000,
          "max": 12000
        },
        "max_straightness_deviation_percent": 0.15,
        "straightness_example_mm_per_m": 1.5,
        "surface_standards": [
          "EN 10163-3 class C",
          "EN 10221 class C"
        ],
        "optimal_production_batch_t": {
          "min": 20,
          "max": 130
        },
        "minimum_production_batch_t": 5,
        "minimum_batch_by_agreement": true,
        "circumscribed_rectangle_sides_sum_max_mm": {
          "asymmetrical": 160,
          "symmetrical": 230
        },
        "suitability_evaluation": "Kỹ sư thiết kế lỗ hình trục cán",
        "production_possibility_diagram": {
          "page": 3,
          "x_axis": "a + b [mm]",
          "x_range_mm": {
            "min": 20,
            "max": 240
          },
          "y_axis": "t [mm]",
          "y_range_mm": {
            "min": 0,
            "max": 40
          },
          "use": "Tham khảo"
        },
        "rolled_materials": [
          "Thép cacbon",
          "Thép kết cấu",
          "Thép dễ cắt gọt",
          "Thép ổ lăn",
          "Thép không gỉ",
          "Thép đặc biệt"
        ],
        "advantages": [
          "Thép hình cán gần đúng hoặc chính là sản phẩm cuối",
          "Giảm chi phí gia công và dao cắt",
          "Giảm khối lượng vật liệu thừa",
          "Cán nóng làm tăng cơ tính",
          "Đồng nhất luyện kim tốt theo mặt cắt ngang",
          "Độ chính xác kích thước và chất lượng bề mặt cao hơn đúc"
        ]
      },
      "image": "assets/steel-equipment/vuhz-special-rolled-sections.webp",
      "sources": [
        {
          "title": "VUHŽ Special Rolled Sections — Production Possibilities",
          "url": "https://vuhz.cz/en/special-rolled-sections/production-possibilities",
          "page": null,
          "notes": "Trang web hiện tại nêu khối lượng một chi tiết tối đa 250 kg."
        },
        {
          "title": "VUHŽ Special Rolled Sections Brochure",
          "url": "https://vuhz.cz/images/prospekty/valcovna.pdf",
          "page": 2,
          "notes": "Brochure nêu khối lượng một chi tiết tối đa 350 kg."
        },
        {
          "title": "VUHŽ Special Rolled Sections — Diagram of Production Possibilities",
          "url": "https://vuhz.cz/images/prospekty/valcovna.pdf",
          "page": 3,
          "notes": ""
        }
      ],
      "updated_at": "2026-11-20"
    },
    {
      "id": "vuhz-centrifugal-reduction-sizing-rolls",
      "name": "VUHŽ Centrifugally Cast Reduction and Sizing Rolls",
      "brand": "VUHŽ",
      "model": "Reduction and Sizing Rolls",
      "description": "Trục cán giảm và định cỡ đúc ly tâm cho các dây chuyền cán ống.",
      "status": "needs-review",
      "stock_status": "Chưa xác nhận tồn kho",
      "area": "rolling",
      "supply_type": "published-ranges",
      "size_table": null,
      "size_table_note": "Catalogue đúc ly tâm và trang reduction rolls không công bố bảng theo cỡ/model; chỉ công bố dải đường kính chính và năng lực công nghệ.",
      "workshop_capabilities": {
        "maximum_raw_casting_weight_kg": 1500,
        "maximum_length_mm": 4000,
        "maximum_outer_diameter_mm": 1000,
        "minimum_inner_diameter_mm": 60,
        "minimum_inner_diameter_condition": "Phụ thuộc chiều dày thành",
        "materials": [
          "Gang",
          "Thép hợp kim",
          "Thép crom",
          "Hợp kim nền niken",
          "Siêu hợp kim",
          "Vật liệu phi tiêu chuẩn",
          "Vật liệu hai lớp",
          "Thành phần hóa học đặc biệt theo yêu cầu"
        ],
        "finalization": [
          "Tiện CNC",
          "Phay",
          "Mài",
          "Xẻ rãnh",
          "Phủ bề mặt",
          "Thấm nitơ",
          "Ép cổ trục",
          "Cân bằng động"
        ],
        "offer_processing_days": {
          "min": 1,
          "max": 5
        },
        "single_piece_production": true
      },
      "conflicts": [],
      "notes": [
        "Dải đường kính là main dimensional series của dòng; lớp làm việc và gia công theo yêu cầu khách hàng.",
        "Khối centrifugal_casting_capabilities là năng lực chung của xưởng đúc ly tâm VUHŽ, không được dùng như giới hạn đặt hàng riêng cho reduction roll nếu chưa được hãng xác nhận."
      ],
      "applications": [
        "Máy cán giảm",
        "Máy cán định cỡ",
        "Máy cán ống liền mạch",
        "Máy cán ống hàn"
      ],
      "spec": {
        "construction": [
          "Một lớp",
          "Hai lớp"
        ],
        "main_diameter_series_mm": {
          "min": 220,
          "max": 900
        },
        "max_tube_diameter_mm": 500,
        "working_layer": "Gang đặc biệt theo yêu cầu khách hàng",
        "machining": [
          "Gia công thô",
          "Gia công theo yêu cầu khách hàng"
        ],
        "suitable_rolling_mills": [
          "Máy cán giảm",
          "Máy cán định cỡ",
          "Máy cán ống liền",
          "Máy cán ống hàn"
        ],
        "advantages": [
          "Chất lượng tối ưu theo quy mô đợt cán",
          "Phù hợp mọi vật liệu cán thông dụng",
          "Cơ tính tốt"
        ],
        "quality_checks": [
          "Toàn bộ quá trình được kiểm soát và giám sát",
          "Thành phần hóa học và cơ tính",
          "Kích thước và dung sai",
          "Thử nghiệm tại phòng thí nghiệm được công nhận"
        ]
      },
      "image": "assets/steel-equipment/vuhz-centrifugal-reduction-sizing-rolls.webp",
      "sources": [
        {
          "title": "VUHŽ Reduction Rolls",
          "url": "https://vuhz.cz/en/centrifugal-casts/product-range/reduction-rolls",
          "page": null,
          "notes": ""
        },
        {
          "title": "VUHŽ Centrifugal Casting — Technical Possibilities",
          "url": "https://vuhz.cz/images/prospekty/slevarna.pdf",
          "page": 3,
          "notes": "Giới hạn trong nguồn này là năng lực chung của đúc ly tâm, không phải giới hạn cam kết riêng cho reduction roll."
        }
      ],
      "updated_at": "2026-11-20"
    }
  ]
};
})(typeof window!=='undefined'?window:globalThis);
