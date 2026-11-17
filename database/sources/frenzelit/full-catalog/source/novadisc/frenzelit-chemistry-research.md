# Frenzelit novaDISC public data import

Official entry point: https://www.frenzelit.com/en/products/gaskets/gasket-materials/download-area links publicly to novaDISC.

English public selector: https://www.novadisc.de/en/gasket-product-design.html

English public help: https://www.novadisc.de/en/help.html

The selector asks for medium, temperature range and operational pressure and offers optional TA Luft, extended application range and show-all-grades controls. The public calculator.js loads data via JSON POST endpoints embedded in its delivered HTML. No login, private storage or undocumented ID guesses were used.

## Scope

- English medium list: 1,196 distinct manufacturer-issued IDs and names.
- Database version from getCountryAndLanguage: 81.
- Public calculator program version: 1.15.
- Country: Viet Nam, country ID 469, country group 4.
- Source getQualitaeten parameters: lang=en, langgrp=4, taluft=false, ea=false, grades=true, tempmin=0, tempmax=0, medid=<an actual ID from getMedium>.
- These are normal application curves. Extended-range or TA-Luft-filtered variants were not substituted.
- All grades were requested for traceability. A separately captured ordinary visible-grade query for water returns 19 grades under country group 4. This is visibility provenance, not a current/discontinued status determination.
- Profiles have different media/application groups per product. Group integers are native novaDISC data and must not be mapped to Garlock A/B/C chemistry ratings.

## Native curve filter

Exact source reference: work/novadisc-calculator.js, function buildQualitaetenSelect(), approximately lines 504–637. Extract retained in work/novadisc-native-filter-excerpt.js. Linear interpolation function interpol() approximately line 5718.

The browser's native filter parses temperature and curve point coordinates with parseInt and operating pressure with parseFloat. It skips metric (0,0) points (padding), locates the adjacent coordinates on each side of both entered temperature endpoints, calculates the pressure by linear interpolation and rejects only if entered pressure is greater than either interpolated pressure. Equality is accepted. Negative interpolated pressure is clamped to zero. Minimum entered temperature must also be >= the record's tmin. The source does not independently use the record's tmax as a complete acceptance test; the curve endpoint can be lower than tmax. At operating pressure 0 the curve check is bypassed in the native code. Preserve null/unknown inputs separately in the receiving application rather than interpreting them as that source default.

The native UI ordinarily requires a temperature range with lower < upper, except 0/0. A receiving tool using one operating temperature can evaluate that temperature on the same piecewise linear curve, but this is an adaptation of the native input flow, not the complete original novaDISC software.

Steam graph output may contain an additional mg99 curve, as seen for novapress 880: (0,0),(80,0.5),(100,1),(120,2),(150,5),(180,10),(200,15.5). The native product filter does not use that graph dataset as a second acceptance rule. The novapress 880 steam selection and graph upper curves agree: (0,125),(120,125),(180,15),(200,0). Keep source graphs and selector acceptance distinct.

## Notes and limits

- Concentration, physical state, formula and original two note fields are retained at medium level. A broad medium name must not silently discard a concentration/condition in its notes.
- Fluorine ID 508 explicitly says to contact applications engineering; its public grade response is "no data". This supports review required, not a fabricated incompatible rating.
- Oxygen gas ID 1082 and liquid ID 1081 carry the note that a BAM test may be necessary. An envelope check alone does not resolve this condition.
- A grade missing from the recorded query means it was not returned for that query. No independent chemistry grade is inferred.
- One native profile is nonmonotonic in temperature after removing zero padding: novapress FLEXIBLE/815 (grade 3), group 1, profile p_0491829bd26db429, with points (0,100),(120,100),(150,0),(0,2),(150,0). Do not silently sort or repair this source record. A review flag is appropriate if that profile is included.
- Two profile metadata pressure maxima are below their curve peaks: novapress 850 (grade 22), group 4, profile p_0ad0e0b22e1dbc7d, nominal pmax 50 bar versus curve peak 70 bar; novatec PREMIUM XP (grade 6), group 3, profile p_af348ce19f1f093a, nominal pmax 10 bar versus curve peak 100 bar. The native browser filter uses the curve. Preserve both original values and expose the inconsistency; conservatively require review if an entered pressure exceeds the lower nominal value instead of inventing a reconciliation.
- Formula strings retain original Unicode chemistry punctuation such as middle dots. The Windows console can display those as replacement-looking symbols, so validate the actual Unicode data rather than console appearance. No U+FFFD replacement characters were found in the imported formulas or medium names.
- novaDISC's English help explicitly says it is not flange design software and the user remains responsible for checking product suitability for the actual use. A materials screening result is not a completed bolted-joint assessment.

## Files

- work/novadisc-media-raw.json — original full English medium list.
- work/novadisc-countries-raw.json — source database/country metadata.
- work/frenzelit-novadisc-raw/medium-<id>.json — cached original per-medium grade responses.
- work/frenzelit-chemistry.json — completed normalized import. Until all responses are available, only frenzelit-chemistry-partial.json exists and has complete=false.
- work/novadisc-fetch-status.json — completion/error status.

Normalized output contains media[].grade_profiles (grade ID → unique profile ID), profiles{} (grade, effective group, source minimum/maximum and exact points/source values), and grades{} (metadata stored once). All original curve points, including zero padding, remain available. The receiving rules adapter should ignore the native metric zero padding while using the actual curve boundary.
