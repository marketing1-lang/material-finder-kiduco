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
          "Mold condition",
          "Typical measuring range in [mm] below the top edge of the copper mold plate:",
          "Nominal range in [mm] recommended for the automatic mold level control:",
          "Minimum mold level that can be approximately indicated (for auto-start purposes only):"
        ],
        "rows": [
          {
            "size": "slab min 100 x 600 mm or bloom min 260 x 350 mm",
            "values": {
              "Typical measuring range in [mm] below the top edge of the copper mold plate:": "20 to 180 mm",
              "Nominal range in [mm] recommended for the automatic mold level control:": "60 to 100 mm",
              "Minimum mold level that can be approximately indicated (for auto-start purposes only):": "220 mm"
            }
          },
          {
            "size": "bloom min 200 x 200 mm",
            "values": {
              "Typical measuring range in [mm] below the top edge of the copper mold plate:": "0 to 120 mm",
              "Nominal range in [mm] recommended for the automatic mold level control:": "40 to 60 mm",
              "Minimum mold level that can be approximately indicated (for auto-start purposes only):": "140 mm"
            }
          }
        ]
      },
      "size_table_note": "",
      "workshop_capabilities": null,
      "conflicts": [
        "Nguồn hãng ghi khác nhau cho dải đo › khuôn slab ≥ 100 × 600 mm hoặc bloom ≥ 260 × 350 mm › dải đo điển hình: 20–160 mm (equipment.pdf, tr. 2, 11/2023) và 20–180 mm (mold_level.pdf, tr. 11, 11/2023); cần VUHŽ xác nhận trước khi chọn."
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
        "measurement_principle": "electromagnetic",
        "evaluation_units": [
          "SH-D",
          "3SH-D"
        ],
        "evaluation_unit_signal_options": {
          "SH-D": {
            "signal_count": 1,
            "signals": [
              "mold level"
            ]
          },
          "3SH-D": {
            "signal_count": 3,
            "signals": [
              "mold level for control",
              "local level left from the submerged entry nozzle",
              "local level right from the submerged entry nozzle"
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
          "short_term_output_fluctuation": "< ±1% of measuring range"
        },
        "temperature_influence": "included in long-term stability",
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
          "construction_basis": "final customer requirements and possibilities",
          "body_material": "solid block from stainless heat-resisted steel",
          "short_time_overflow_protection": "efficient water cooling",
          "assemblies": [
            {
              "component": "slab sensor including 3 m cable",
              "dimensions_mm": [
                63,
                150,
                570
              ],
              "approximate_mass_kg": 30
            },
            {
              "component": "slab sensor cover",
              "dimensions_mm": [
                83.5,
                220,
                590
              ],
              "mass_kg": 19
            },
            {
              "component": "one bloom sensor",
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
          "humidity_condition": "non-condensing",
          "communication": [
            "Profibus DP",
            "EtherNet/IP",
            "hard wire by user interface SH-DI"
          ],
          "analog_output": {
            "signal": "global mold level",
            "current_ma": "4–20",
            "reference_period_ms": 20
          },
          "analog_inputs": [
            "EMBR current transducer",
            "MEMS current transducer"
          ],
          "digital_inputs": [
            "DI1 — mold oscillations",
            "DI2 — reserve"
          ]
        },
        "measurement_characteristics": [
          "measures true molten-steel level regardless of slag or casting-powder thickness",
          "characteristic independent of steel grade",
          "slab detector measures global level approximately ±300 mm from sensor axis",
          "bloom detector measures near two opposite mold walls",
          "signal can be used for automatic start of casting"
        ],
        "diagnostics": [
          "permanent checking of transition resistance of connector contacts",
          "leakage-resistance measurement in sensor and intermediate cable during AUTOSET",
          "SELF-TEST of detector electronic part"
        ],
        "automatic_functions": [
          "automatic PLC initialization of AUTOSET",
          "remote zero calibration before casting"
        ],
        "interference_compensation": [
          "narrow mold plates on slab or thin-slab molds",
          "vertical tundish movement when sensor-cover gap is below 200 mm",
          "liquid-steel surface waves in slab mold",
          "EMBR or MEMS influence",
          "local metal-tool manipulation or liquid-steel splash near one reading coil"
        ],
        "installation_conditions": [
          "proper fixing of sensors on mold top",
          "no ferromagnetic tool handling near sensor during automatic control",
          "no splashed steel near sensing coils",
          "sufficient cooling-water flow meeting technical requirements",
          "good mechanical condition of sensors",
          "ferromagnetic phase below 1% near sensor when MEMS, FC mold or EMBR is used"
        ],
        "caster_configurations": [
          "single sensor for slab caster",
          "pair of sensors for slab or thin-slab caster",
          "pair of sensors for bloom caster with rectangular mold",
          "pair of sensors for bloom caster with round mold",
          "pair of sensors for beam-blank caster"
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
          "service_interface": "SH-DS — Service (USB)",
          "optional_user_interface": "SH-DI — Analog I/O / Digital I/O",
          "standard_signal": "MOLD OSCILLATION",
          "optional_signal": "EMS / EMBR signal",
          "outputs": [
            "PLC communication",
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
        "source_format": "scanned image table",
        "columns": [
          "Rated Speed",
          "Nominal AC Voltage",
          "Rated Torque",
          "Rated AC Current",
          "Motor max Torque",
          "Motor max Current",
          "Motor max Temperature",
          "Continuous Force Rating",
          "Peak Force",
          "Nominal Speed",
          "Stroke",
          "Protection",
          "Surrounding Temp. Range",
          "Power",
          "Weight",
          "Pitch of Ball Screw",
          "Ball Screw Diameter"
        ],
        "rows": [
          {
            "size": "VUN4-0750/10",
            "values": {
              "Rated Speed": "3000 min⁻¹",
              "Nominal AC Voltage": "380 V",
              "Rated Torque": "6,1 Nm",
              "Rated AC Current": "5,14 A",
              "Motor max Torque": "22,5 Nm",
              "Motor max Current": "22,35 A",
              "Motor max Temperature": "145 °C",
              "Continuous Force Rating": "3 756 N",
              "Peak Force": "10 000 N",
              "Nominal Speed": "500 mm/s",
              "Stroke": "120 mm",
              "Protection": "IP 64",
              "Surrounding Temp. Range": "-20 ÷ +90 °C",
              "Power": "1,91 kW",
              "Weight": "16 kg",
              "Pitch of Ball Screw": "10 mm/rev",
              "Ball Screw Diameter": "20 mm"
            }
          },
          {
            "size": "VUN4-0750/5",
            "values": {
              "Rated Speed": "3000 min⁻¹",
              "Nominal AC Voltage": "380 V",
              "Rated Torque": "6,1 Nm",
              "Rated AC Current": "5,14 A",
              "Motor max Torque": "22,5 Nm",
              "Motor max Current": "22,35 A",
              "Motor max Temperature": "145 °C",
              "Continuous Force Rating": "7 512 N",
              "Peak Force": "10 000 N",
              "Nominal Speed": "250 mm/s",
              "Stroke": "120 mm",
              "Protection": "IP 64",
              "Surrounding Temp. Range": "-20 ÷ +90 °C",
              "Power": "1,91 kW",
              "Weight": "16 kg",
              "Pitch of Ball Screw": "5 mm/rev",
              "Ball Screw Diameter": "20 mm"
            }
          },
          {
            "size": "VUN4-0960/5",
            "values": {
              "Rated Speed": "3000 min⁻¹",
              "Nominal AC Voltage": "380 V",
              "Rated Torque": "7,7 Nm",
              "Rated AC Current": "6,0 A",
              "Motor max Torque": "29,0 Nm",
              "Motor max Current": "27,0 A",
              "Motor max Temperature": "145 °C",
              "Continuous Force Rating": "9 483 N",
              "Peak Force": "13 400 N",
              "Nominal Speed": "250 mm/s",
              "Stroke": "120 mm",
              "Protection": "IP 64",
              "Surrounding Temp. Range": "-20 ÷ +90 °C",
              "Power": "2,43 kW",
              "Weight": "16,5 kg",
              "Pitch of Ball Screw": "5 mm/rev",
              "Ball Screw Diameter": "20 mm"
            }
          },
          {
            "size": "VUN4-1130/5",
            "values": {
              "Rated Speed": "3000 min⁻¹",
              "Nominal AC Voltage": "380 V",
              "Rated Torque": "8,8 Nm",
              "Rated AC Current": "7,4 A",
              "Motor max Torque": "34,0 Nm",
              "Motor max Current": "28,0 A",
              "Motor max Temperature": "145 °C",
              "Continuous Force Rating": "10 837 N",
              "Peak Force": "32 740 N",
              "Nominal Speed": "250 mm/s",
              "Stroke": "120 mm",
              "Protection": "IP 64",
              "Surrounding Temp. Range": "-20 ÷ +90 °C",
              "Power": "2,76 kW",
              "Weight": "17,0 kg",
              "Pitch of Ball Screw": "5 mm/rev",
              "Ball Screw Diameter": "20 mm"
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
        "motor_type": "brushless",
        "positioning_precision_mm": "±0.01",
        "self_locking": false,
        "manual_movement_force": "low",
        "feedback_options": [
          "absolute",
          "relative"
        ],
        "inverter_options": [
          "Kollmorgen S700",
          "Kollmorgen AKD",
          "Siemens"
        ],
        "features": [
          "brushless motor",
          "low weight",
          "optional identification board and control box",
          "customer-specific stopper-mechanism connection",
          "thermo resistor",
          "low maintenance cost",
          "special aluminium body for heat removal"
        ],
        "components": [
          "piston rod with ball screw and nut",
          "motor",
          "control box — option",
          "feedback",
          "Harting connector including identification board",
          "upper fixing bolt",
          "bottom fixing",
          "actuator clamp — option"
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
          "remote PLC",
          "computer"
        ],
        "installation_locations": [
          "tundish",
          "continuous casting machine",
          "ladle",
          "automatic pouring line"
        ],
        "accessories": [
          "telescopic feeding tubes including water-cooled versions",
          "inlet and outlet guide pipes with guiding rolls",
          "electronic wire-end detection",
          "hydraulic or pneumatic cutting device",
          "remote control from superior PLC or computer"
        ],
        "services": [
          "repair",
          "revamping",
          "spare-parts supply"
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
        "acronym": "Magnesium Wire Injection System",
        "process": "cored wire injection",
        "operation": "batch",
        "process_chamber": "closed and exhausted",
        "control": "PLC with cored-wire dosing calculation",
        "treated_material": "ductile cast iron in ladle",
        "fume_handling": "reactive fumes drawn off and captured in efficient filters",
        "station_dimension_basis": "mass of treated cast iron in the ladle",
        "benefits": [
          "economical",
          "accurate",
          "repeatable",
          "environmentally friendly"
        ],
        "design_basis": "individual customer needs and conditions"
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
        "test_object": "porous purging plug",
        "measured_property": "permeability",
        "design_basis": "customer-specific",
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
        "design_basis": "tailor-made to customer requirements",
        "protection_gas": "argon",
        "control_architecture": "Siemens PLC",
        "flow_meter": {
          "type": "precise electronic",
          "principle": "mass"
        },
        "systems": [
          "inert-gas blowing regulation and control for EAF, EIF and BOF vessels",
          "ladle and tundish inert-gas flow control with automatic quick-acting coupling",
          "multi-circuit argon protection of steel flow between ladle, tundish and CCM mold"
        ],
        "functions": [
          "regulation",
          "diagnostics",
          "communication"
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
        "design_basis": "customer-specific",
        "machine_type": "single-purpose machine",
        "design_documentation": [
          "VUHŽ own design",
          "customer-supplied documentation"
        ],
        "parameter_customization": true,
        "lifecycle_services": [
          "repair",
          "modernization"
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
        "design_basis": "customer-specific",
        "machine_type": "single-purpose machine",
        "design_documentation": [
          "VUHŽ own design",
          "customer-supplied documentation"
        ],
        "parameter_customization": true,
        "lifecycle_services": [
          "repair",
          "modernization"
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
        "suitability_evaluation": "roll-pass designer",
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
          "use": "orientational"
        },
        "rolled_materials": [
          "carbon steel",
          "engineering steel",
          "free-cutting steel",
          "bearing steel",
          "stainless steel",
          "special steel"
        ],
        "advantages": [
          "rolled section is close to or is the final product",
          "reduced machining and cutting-tool cost",
          "reduced unused material mass",
          "hot rolling increases mechanical properties",
          "good transverse metallurgical homogeneity",
          "higher dimensional accuracy and surface quality than casting"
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
        "minimum_inner_diameter_condition": "depends on wall thickness",
        "materials": [
          "cast irons",
          "alloy steels",
          "chromium steels",
          "nickel-based alloys",
          "superalloys",
          "non-standard materials",
          "double-layer materials",
          "special chemical composition on request"
        ],
        "finalization": [
          "CNC lathe-turning",
          "milling",
          "grinding",
          "fluting",
          "coating",
          "nitriding",
          "neck pressing",
          "dynamic balancing"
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
          "monolayer",
          "double-layer"
        ],
        "main_diameter_series_mm": {
          "min": 220,
          "max": 900
        },
        "max_tube_diameter_mm": 500,
        "working_layer": "special cast iron according to customer requirements",
        "machining": [
          "rough machined",
          "machined to customer requirements"
        ],
        "suitable_rolling_mills": [
          "reduction mills",
          "sizing mills",
          "seamless tube mills",
          "welded tube mills"
        ],
        "advantages": [
          "quality optimized to campaign size",
          "suitable for all commonly rolled materials",
          "great mechanical properties"
        ],
        "quality_checks": [
          "whole process controlled and monitored",
          "chemical and mechanical properties",
          "dimensions and tolerances",
          "accredited laboratory testing"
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
