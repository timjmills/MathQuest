// FROZEN SHARE-CODE TABLES — generated 2026-09-19 from the live SKILLS table.
// Every shared link, skill code, settings code and mixed-mode code decodes through these
// tables, so they are APPEND-ONLY:
//   - never edit, reorder or delete an existing entry (even if the skill is retired —
//     retired ids are redirected in skill-aliases.js instead);
//   - new skills need no entry here: data.js / skill-order.js assign them the next free slot.
// tests/scripts/ws-code-snapshot.mjs fails if an existing entry changes.
//
// APPEND-ONLY EXTENSION, 2026-09-20 (owner ruling R1). New skills still do not *need* an entry,
// but pinning them the moment they are added is better: an auto-assigned code depends on the
// iteration order of SKILLS, so a later skill added in an earlier category would move it. A
// pinned code cannot move. The P4 appends below are therefore pinned at the codes the auto
// assigner would itself have given them, in its own order, starting at the first free slot (T6).

export const FROZEN_SKILL_CODES = {
    // counting
    "counting:count_objects": "AA", "counting:count_sequence": "AB", "counting:number_seq_fill": "AC",
    "counting:mixed_counting": "SB",
    // comparing
    "comparing:compare_groups": "AD", "comparing:compare_objects": "AE", "comparing:classify_count": "AF",
    "comparing:mixed_comparing": "SC",
    // composing
    "composing:number_bonds": "AG", "composing:make_ten": "AH", "composing:teen_compose": "AJ",
    "composing:tens_foundation_visual": "AK", "composing:hundreds_chart_fill": "AL",
    "composing:ten_frame_build": "AM", "composing:ten_frame_build_teen": "AN", "composing:base10_build": "AP",
    "composing:base10_regroup": "AQ", "composing:base10_build_hundreds": "AR", "composing:odd_even": "AS",
    "composing:select_even_odd": "AT", "composing:number_word_form": "AU", "composing:fraction_number_line": "AV",
    "composing:whole_as_fraction": "AW", "composing:compose_whole": "AX", "composing:mixed_composing": "SD",
    // addition
    "addition:add_facts": "AY", "addition:add_sub_10s": "AZ", "addition:add_sub_100s": "A2", "addition:add": "A3",
    "addition:add_word_problems": "A4", "addition:add_word_problems_plain": "A5",
    "addition:add_sub_fact_family": "A6", "addition:number_families_add": "A7",
    "addition:number_families_add_med": "A8", "addition:number_families_add_hard": "A9", "addition:add_three": "BA",
    "addition:comparison_word": "BB", "addition:equal_sign": "BC", "addition:add_5_pictures": "BD",
    "addition:add_10_no_regroup": "BE", "addition:add_10_regroup": "BF", "addition:add_10_mixed": "BG",
    "addition:add_20_no_regroup": "BH", "addition:add_20_regroup": "BJ", "addition:add_20_mixed": "BK",
    "addition:add_50_no_regroup": "BL", "addition:add_50_regroup": "BM", "addition:add_50_mixed": "BN",
    "addition:add_100_no_regroup": "BP", "addition:add_100_regroup": "BQ", "addition:add_100_mixed": "BR",
    "addition:add_1k_no_regroup": "BS", "addition:add_1k_regroup": "BT", "addition:add_1k_mixed": "BU",
    "addition:add_10k_no_regroup": "BV", "addition:add_10k_regroup": "BW", "addition:add_10k_mixed": "BX",
    "addition:add_100k_no_regroup": "BY", "addition:add_100k_regroup": "BZ", "addition:add_100k_mixed": "B2",
    "addition:add_1m_no_regroup": "B3", "addition:add_1m_regroup": "B4", "addition:add_1m_mixed": "B5",
    "addition:add_wp_10": "B6", "addition:add_wp_10_plain": "B7", "addition:add_wp_20": "B8",
    "addition:add_wp_20_plain": "B9", "addition:add_wp_50": "CA", "addition:add_wp_50_plain": "CB",
    "addition:add_wp_100": "CC", "addition:add_wp_100_plain": "CD", "addition:add_wp_1k": "CE",
    "addition:add_wp_1k_plain": "CF", "addition:add_wp_10k": "CG", "addition:add_wp_10k_plain": "CH",
    "addition:add_wp_100k": "CJ", "addition:add_wp_100k_plain": "CK", "addition:add_wp_1m": "CL",
    "addition:add_wp_1m_plain": "CM", "addition:nl_add": "CN", "addition:number_line_add": "CP",
    "addition:cloze_addition": "CQ", "addition:mixed_addition": "SF",
    // subtraction
    "subtraction:sub_facts": "CR", "subtraction:subtract": "CS", "subtraction:sub_word_problems": "CT",
    "subtraction:sub_word_problems_plain": "CU", "subtraction:missing_add_sub": "CV",
    "subtraction:sub_5_pictures": "CW", "subtraction:unknown_start_wp": "CX", "subtraction:sub_10_no_regroup": "CY",
    "subtraction:sub_10_regroup": "CZ", "subtraction:sub_10_mixed": "C2", "subtraction:sub_20_no_regroup": "C3",
    "subtraction:sub_20_regroup": "C4", "subtraction:sub_20_mixed": "C5", "subtraction:sub_50_no_regroup": "C6",
    "subtraction:sub_50_regroup": "C7", "subtraction:sub_50_mixed": "C8", "subtraction:sub_100_no_regroup": "C9",
    "subtraction:sub_100_regroup": "DA", "subtraction:sub_100_mixed": "DB", "subtraction:sub_1k_no_regroup": "DC",
    "subtraction:sub_1k_regroup": "DD", "subtraction:sub_1k_mixed": "DE", "subtraction:sub_10k_no_regroup": "DF",
    "subtraction:sub_10k_regroup": "DG", "subtraction:sub_10k_mixed": "DH", "subtraction:sub_100k_no_regroup": "DJ",
    "subtraction:sub_100k_regroup": "DK", "subtraction:sub_100k_mixed": "DL", "subtraction:sub_1m_no_regroup": "DM",
    "subtraction:sub_1m_regroup": "DN", "subtraction:sub_1m_mixed": "DP", "subtraction:sub_wp_10": "DQ",
    "subtraction:sub_wp_10_plain": "DR", "subtraction:sub_wp_20": "DS", "subtraction:sub_wp_20_plain": "DT",
    "subtraction:sub_wp_50": "DU", "subtraction:sub_wp_50_plain": "DV", "subtraction:sub_wp_100": "DW",
    "subtraction:sub_wp_100_plain": "DX", "subtraction:sub_wp_1k": "DY", "subtraction:sub_wp_1k_plain": "DZ",
    "subtraction:sub_wp_10k": "D2", "subtraction:sub_wp_10k_plain": "D3", "subtraction:sub_wp_100k": "D4",
    "subtraction:sub_wp_100k_plain": "D5", "subtraction:sub_wp_1m": "D6", "subtraction:sub_wp_1m_plain": "D7",
    "subtraction:nl_sub": "D8", "subtraction:number_line_sub": "D9", "subtraction:mixed_add_sub": "SG",
    "subtraction:mixed_subtraction": "SH",
    // multiplication
    "multiplication:mult_facts": "EA", "multiplication:multiply": "EB", "multiplication:arrays_groups": "EC",
    "multiplication:dot_array_mult": "ED", "multiplication:mult_properties": "EE",
    "multiplication:mult_word_problems": "EF", "multiplication:mult_word_problems_plain": "EG",
    "multiplication:mult_comparison": "EH", "multiplication:mult_comparison_plain": "EJ",
    "multiplication:area_model_mult": "EK", "multiplication:area_model_mult_hard": "EL",
    "multiplication:mult_div_fact_family": "EM", "multiplication:number_families_mult": "EN",
    "multiplication:number_families_mult_med": "EP", "multiplication:number_families_mult_hard": "EQ",
    "multiplication:mult_chart": "ER", "multiplication:mult_chart_easy": "ES",
    "multiplication:mult_chart_medium": "ET", "multiplication:mult_chart_hard": "EU", "multiplication:nl_mult": "EV",
    "multiplication:mixed_multiplication": "SJ",
    // division
    "division:div_facts": "EW", "division:divide": "EX", "division:div_remainders": "EY",
    "division:div_word_problems": "EZ", "division:div_word_problems_plain": "E2",
    "division:remainder_interpret": "E3", "division:remainder_contexts": "E4", "division:box_division_easy": "E5",
    "division:box_division_hard": "E6", "division:area_model_div_2by1": "E7", "division:area_model_div_3by1": "E8",
    "division:long_div_2digit": "E9", "division:missing_mult_div": "FA", "division:nl_div": "FB",
    "division:mixed_mult_div": "SK", "division:mixed_division": "SL",
    // integers
    "integers:number_line_int": "FC", "integers:compare_int": "FD", "integers:add_int": "FE",
    "integers:sub_int": "FF", "integers:order_negatives": "FG", "integers:integer_nl_drag": "FH",
    "integers:abs_value": "FJ", "integers:opposite_numbers": "FK", "integers:ordering_rationals": "FL",
    "integers:mixed_integers": "SM",
    // number_ops_mixed
    "number_ops_mixed:word_problems_mixed": "FM", "number_ops_mixed:word_problems_mixed_plain": "FN",
    "number_ops_mixed:number_families_mixed": "FP", "number_ops_mixed:number_families_mixed_med": "FQ",
    "number_ops_mixed:number_families_mixed_hard": "FR", "number_ops_mixed:mixed": "SN",
    "number_ops_mixed:operations_all": "SP",
    // fractions
    "fractions:identify": "FS", "fractions:write_fraction": "FT", "fractions:shade_fraction": "FU",
    "fractions:equiv_frac_visual": "FV", "fractions:equiv_frac_nv": "FW", "fractions:select_equiv_frac": "FX",
    "fractions:equivalent": "FY", "fractions:fraction_of_set": "FZ", "fractions:fraction_of_set_hard": "F2",
    "fractions:compare": "F3", "fractions:simplify": "F4", "fractions:improper_mixed": "F5",
    "fractions:compose_target_frac": "F6", "fractions:identify_nv": "F7", "fractions:fraction_of_set_nv": "F8",
    "fractions:fraction_of_set_hard_nv": "F9", "fractions:order_fractions": "GA",
    "fractions:order_frac_numline": "GB", "fractions:benchmark_fractions": "GC", "fractions:compare_frac_lcd": "GD",
    "fractions:graph_fractions": "GE", "fractions:round_fractions": "GF", "fractions:fraction_bar_ops": "GG",
    "fractions:fraction_nl_drag": "GH", "fractions:mixed_improper_visual": "SQ", "fractions:mixed_fractions": "SR",
    "fractions:mixed_nl_drag": "SS",
    // fraction_operations
    "fraction_operations:add_fractions_like": "GJ", "fraction_operations:sub_fractions_like": "GK",
    "fraction_operations:add_mixed_like": "GL", "fraction_operations:sub_mixed_like": "GM",
    "fraction_operations:mult_frac_whole": "GN", "fraction_operations:decompose_fractions": "GP",
    "fraction_operations:frac_word_problems": "GQ", "fraction_operations:frac_word_problems_plain": "GR",
    "fraction_operations:frac_10_100": "GS", "fraction_operations:add_frac_unlike": "GT",
    "fraction_operations:sub_frac_unlike": "GU", "fraction_operations:add_mixed_unlike": "GV",
    "fraction_operations:sub_mixed_unlike": "GW", "fraction_operations:add_frac_like_nv": "GX",
    "fraction_operations:sub_frac_like_nv": "GY", "fraction_operations:add_frac_unlike_nv": "GZ",
    "fraction_operations:sub_frac_unlike_nv": "G2", "fraction_operations:add_mixed_like_nv": "G3",
    "fraction_operations:sub_mixed_like_nv": "G4", "fraction_operations:add_mixed_unlike_nv": "G5",
    "fraction_operations:sub_mixed_unlike_nv": "G6", "fraction_operations:mult_frac_whole_nv": "G7",
    "fraction_operations:decompose_frac_nv": "G8", "fraction_operations:frac_10_100_nv": "G9",
    "fraction_operations:mult_frac_frac_nv": "HA", "fraction_operations:div_unit_frac_nv": "HB",
    "fraction_operations:frac_as_div_nv": "HC", "fraction_operations:frac_as_div_word": "HD",
    "fraction_operations:mult_scaling_nv": "HE", "fraction_operations:mult_frac_frac": "HF",
    "fraction_operations:div_unit_fraction": "HG", "fraction_operations:frac_as_division": "HH",
    "fraction_operations:mult_scaling": "HJ", "fraction_operations:frac_mult_word": "HK",
    "fraction_operations:frac_mult_word_plain": "HL", "fraction_operations:frac_word_mixed": "HM",
    "fraction_operations:frac_word_mixed_plain": "HN", "fraction_operations:estimate_frac_ops": "HP",
    "fraction_operations:mixed_fraction_ops": "ST",
    // decimals
    "decimals:add_decimal": "HQ", "decimals:sub_decimal": "HR", "decimals:mult_decimal": "HS",
    "decimals:div_decimal": "HT", "decimals:compare_decimal": "HU", "decimals:compare_thousandths": "HV",
    "decimals:round_decimals": "HW", "decimals:round_thousandths": "HX", "decimals:order_decimals": "HY",
    "decimals:decimal_nl_drag": "HZ", "decimals:mixed_decimals": "SU",
    // conversions
    "conversions:f_to_d": "H2", "conversions:d_to_f": "H3", "conversions:f_to_p": "H4", "conversions:p_to_f": "H5",
    "conversions:d_to_p": "H6", "conversions:p_to_d": "H7", "conversions:percent_visual": "H8",
    "conversions:percent_of_number": "H9", "conversions:find_whole_from_pct": "JA", "conversions:order_fdp": "JB",
    "conversions:ratio_intro": "JC", "conversions:unit_rate_intro": "JD", "conversions:double_num_line": "JE",
    "conversions:equiv_ratios": "JF", "conversions:ratio_tables": "JG", "conversions:mixed_conversions": "SV",
    // shapes_early
    "shapes_early:name_2d_shapes": "JH", "shapes_early:name_3d_shapes": "JJ",
    "shapes_early:shape_name_match_2d": "JK", "shapes_early:shape_name_match_3d": "JL",
    "shapes_early:shape_positions": "JM", "shapes_early:shape_corners_count": "JN",
    "shapes_early:count_edges_faces_vertices": "JP", "shapes_early:count_sides_vertices_2d": "JQ",
    "shapes_early:order_objects_length": "JR", "shapes_early:measure_nonstandard": "JS",
    "shapes_early:compose_shapes": "JT", "shapes_early:compose_hexagon": "JU",
    "shapes_early:compose_rect_from_squares": "JV", "shapes_early:partition_shapes": "JW",
    "shapes_early:shape_attributes": "JX", "shapes_early:compose_from_attributes": "JY",
    "shapes_early:mixed_shapes_early": "S2",
    // area_perimeter
    "area_perimeter:perimeter_intro": "JZ", "area_perimeter:area_unit_squares": "J2",
    "area_perimeter:perimeter_grid": "J3", "area_perimeter:perimeter": "J4", "area_perimeter:area": "J5",
    "area_perimeter:area_perimeter": "J6", "area_perimeter:area_distributive_visual": "J7",
    "area_perimeter:area_triangle": "J8", "area_perimeter:area_polygon_decompose": "J9",
    "area_perimeter:composite_shapes": "KA", "area_perimeter:volume": "KB", "area_perimeter:volume_composite": "KC",
    "area_perimeter:mixed_area_perimeter": "S3",
    // angles_lines
    "angles_lines:identify_angles": "KD", "angles_lines:measure_angles": "KE", "angles_lines:identify_lines": "KF",
    "angles_lines:symmetry": "KG", "angles_lines:place_symmetry_lines": "KH", "angles_lines:additive_angles": "KJ",
    "angles_lines:mixed_angles_lines": "S4",
    // shapes_classify
    "shapes_classify:classify_triangles": "KK", "shapes_classify:classify_quads": "KL",
    "shapes_classify:hotspot_quads": "KM", "shapes_classify:net_identify": "KN",
    "shapes_classify:cross_section_3d": "KP", "shapes_classify:mixed_shapes": "S5",
    // coordinates
    "coordinates:coordinate_q1": "KQ", "coordinates:coordinate_graph": "KR", "coordinates:coord_distance_q1": "KS",
    "coordinates:coord_polygon": "KT", "coordinates:net_surface_area": "KU", "coordinates:geo_reflect": "KV",
    "coordinates:geo_rotate": "KW", "coordinates:geo_translate": "KX", "coordinates:coordinate_all": "S6",
    "coordinates:mixed_coordinates": "S7",
    // measurement
    "measurement:time_hour": "KY", "measurement:time_half_hour": "KZ", "measurement:time_quarter": "K2",
    "measurement:time_5min": "K3", "measurement:time_1min": "K4", "measurement:time_analog_digital": "K5",
    "measurement:time_match_clock": "K6", "measurement:order_clocks_analog_asc": "K7",
    "measurement:order_clocks_analog_desc": "K8", "measurement:order_clocks_digital_asc": "K9",
    "measurement:order_clocks_digital_desc": "LA", "measurement:elapsed_30min": "LB",
    "measurement:elapsed_hour": "LC", "measurement:elapsed_15min": "LD", "measurement:elapsed_mixed": "LE",
    "measurement:elapsed_find_duration": "LF", "measurement:elapsed_visual_easy": "LG",
    "measurement:elapsed_visual_medium": "LH", "measurement:elapsed_visual_hard": "LJ",
    "measurement:heavier_lighter_visual": "LK", "measurement:pictograph_intro": "LL",
    "measurement:bar_graph_intro": "LM", "measurement:reading_ruler": "LN", "measurement:reading_ruler_hard": "LP",
    "measurement:money_count": "LQ", "measurement:money": "LR", "measurement:equiv_coin_sets": "LS",
    "measurement:enough_money": "LT", "measurement:make_change_least_coins": "LU", "measurement:temperature": "LV",
    "measurement:capacity": "LW", "measurement:unit_conversions": "LX", "measurement:length_customary": "LY",
    "measurement:length_metric": "LZ", "measurement:unit_conversion_word": "L2",
    "measurement:mass_volume_liquid": "L3", "measurement:estimate_length": "L4",
    "measurement:mixed_measurement": "S8", "measurement:mixed_time": "S9",
    // graphs
    "graphs:bar_graph": "L5", "graphs:build_bar_graph": "L6", "graphs:pictograph": "L7",
    "graphs:build_pictograph": "L8", "graphs:tally_chart": "L9", "graphs:line_plot": "MA",
    "graphs:line_plot_g2": "MB", "graphs:line_plot_fractions": "MC", "graphs:pie_chart": "MD",
    "graphs:mixed_graphs": "TD",
    // data_analysis
    "data_analysis:mean": "ME", "data_analysis:median": "MF", "data_analysis:mode": "MG", "data_analysis:range": "MH",
    "data_analysis:box_plot_intro": "MJ", "data_analysis:histogram_read": "MK", "data_analysis:mad": "ML",
    "data_analysis:statistical_question": "MM", "data_analysis:mixed_data_analysis": "TE",
    // probability
    "probability:probability_basic": "MN", "probability:mixed_probability": "TF",
    // patterns
    "patterns:seq_2": "MP", "patterns:seq_5": "MQ", "patterns:seq_10": "MR", "patterns:count_by_fill": "MS",
    "patterns:skip_count_line": "MT", "patterns:skip_count_grid": "MU", "patterns:count_by_step_up": "MV",
    "patterns:count_by_step_down": "MW", "patterns:count_by_powers_of_10": "MX", "patterns:double": "MY",
    "patterns:halve": "MZ", "patterns:shape_pattern": "M2", "patterns:number_pattern": "M3",
    "patterns:pattern_relationship": "M4", "patterns:mixed_patterns": "TH",
    // algebra
    "algebra:tape_diagram": "M5", "algebra:tape_diagram_plain": "M6", "algebra:multi_step_word": "M7",
    "algebra:multi_step_word_plain": "M8", "algebra:solve_unknown": "M9", "algebra:balance_addsub": "NA",
    "algebra:write_expression": "NB", "algebra:evaluate_expression": "NC", "algebra:evaluate_expression_hard": "ND",
    "algebra:inequalities": "NE", "algebra:combine_like_terms": "NF", "algebra:distributive_expr": "NG",
    "algebra:function_table_easy": "NH", "algebra:function_table_hard": "NJ", "algebra:algebra_word_mixed": "NK",
    "algebra:algebra_word_mixed_plain": "NL", "algebra:solve_eq_addsub": "NM", "algebra:solve_eq_multdiv": "NN",
    "algebra:solve_eq_twostep": "NP", "algebra:write_equation": "NQ", "algebra:build_expr_addsub": "NR",
    "algebra:build_expr_multdiv": "NS", "algebra:mixed_algebra": "TJ",
    // order_of_operations
    "order_of_operations:oop_easy": "NT", "order_of_operations:oop_medium": "NU",
    "order_of_operations:oop_hard": "NV", "order_of_operations:two_ops_no_paren": "NW",
    "order_of_operations:three_ops_no_paren": "NX", "order_of_operations:multi_ops_no_paren": "NY",
    "order_of_operations:paren_simple": "NZ", "order_of_operations:paren_multi": "N2",
    "order_of_operations:nested_complex": "N3", "order_of_operations:exponents_simple": "N4",
    "order_of_operations:compare_expressions": "N5", "order_of_operations:mixed_order_ops": "TK",
    // placevalue
    "placevalue:more_less_10": "N6", "placevalue:more_less_100": "N7", "placevalue:place_value_disks": "N8",
    "placevalue:pv_disks_build": "N9", "placevalue:pv_digit_drag": "PA", "placevalue:number_word_names": "PB",
    "placevalue:place_value_10x": "PC", "placevalue:identify": "PD", "placevalue:value": "PE",
    "placevalue:compare": "PF", "placevalue:expand": "PG", "placevalue:combine": "PH",
    "placevalue:order_least_to_greatest": "PJ", "placevalue:order_greatest_to_least": "PK",
    "placevalue:mixed_placevalue": "TL",
    // number_sense
    "number_sense:rounding_visual": "PL", "number_sense:nearest_10": "PM", "number_sense:nearest_100": "PN",
    "number_sense:nearest_1000": "PP", "number_sense:nearest_10000": "PQ", "number_sense:nearest_100000": "PR",
    "number_sense:nearest_million": "PS", "number_sense:round_sort_10": "PT", "number_sense:round_sort_100": "PU",
    "number_sense:round_sort_1000": "PV", "number_sense:round_sort_10000": "PW",
    "number_sense:round_sort_100000": "PX", "number_sense:round_sort_million": "PY",
    "number_sense:round_sort_tenths": "PZ", "number_sense:round_sort_hundredths": "P2",
    "number_sense:estimate_sum": "P3", "number_sense:estimate_diff": "P4", "number_sense:estimate_sums_diffs": "P5",
    "number_sense:estimate_products": "P6", "number_sense:estimate_quotient": "P7",
    "number_sense:rounding_table": "P8", "number_sense:make_a_ten": "P9", "number_sense:doubles_near_doubles": "QA",
    "number_sense:compensation": "QB", "number_sense:mixed_number_sense": "TM",
    // number_theory
    "number_theory:prime_composite": "QC", "number_theory:factors_identify": "QD",
    "number_theory:factor_tchart_easy": "QE", "number_theory:factor_tchart_medium": "QF",
    "number_theory:factor_tchart_hard": "QG", "number_theory:factor_links_easy": "QH",
    "number_theory:factor_links_medium": "QJ", "number_theory:factor_links_hard": "QK",
    "number_theory:multiples": "QL", "number_theory:gcf_easy": "QM", "number_theory:gcf_hard": "QN",
    "number_theory:lcm": "QP", "number_theory:divisibility_sort": "QQ", "number_theory:mixed_number_theory": "TN",
    // vocabulary
    "vocabulary:vocab_grade_K": "QR", "vocabulary:vocab_grade_1": "QS", "vocabulary:vocab_grade_2": "QT",
    "vocabulary:vocab_grade_3": "QU", "vocabulary:vocab_grade_4": "QV", "vocabulary:vocab_grade_5": "QW",
    "vocabulary:vocab_grade_6": "QX", "vocabulary:vocab_grade_K_operations": "QY",
    "vocabulary:vocab_grade_K_counting": "QZ", "vocabulary:vocab_grade_K_geometry": "Q2",
    "vocabulary:vocab_grade_K_data": "Q3", "vocabulary:vocab_grade_K_algebra": "Q4",
    "vocabulary:vocab_grade_K_measurement": "Q5", "vocabulary:vocab_grade_1_operations": "Q6",
    "vocabulary:vocab_grade_1_counting": "Q7", "vocabulary:vocab_grade_1_geometry": "Q8",
    "vocabulary:vocab_grade_1_data": "Q9", "vocabulary:vocab_grade_1_algebra": "RA",
    "vocabulary:vocab_grade_1_measurement": "RB", "vocabulary:vocab_grade_2_operations": "RC",
    "vocabulary:vocab_grade_2_counting": "RD", "vocabulary:vocab_grade_2_fractions": "RE",
    "vocabulary:vocab_grade_2_geometry": "RF", "vocabulary:vocab_grade_2_data": "RG",
    "vocabulary:vocab_grade_2_algebra": "RH", "vocabulary:vocab_grade_2_measurement": "RJ",
    "vocabulary:vocab_grade_3_operations": "RK", "vocabulary:vocab_grade_3_fractions": "RL",
    "vocabulary:vocab_grade_3_geometry": "RM", "vocabulary:vocab_grade_3_data": "RN",
    "vocabulary:vocab_grade_3_algebra": "RP", "vocabulary:vocab_grade_3_measurement": "RQ",
    "vocabulary:vocab_grade_4_operations": "RR", "vocabulary:vocab_grade_4_fractions": "RS",
    "vocabulary:vocab_grade_4_geometry": "RT", "vocabulary:vocab_grade_4_data": "RU",
    "vocabulary:vocab_grade_4_algebra": "RV", "vocabulary:vocab_grade_4_measurement": "RW",
    "vocabulary:vocab_grade_5_operations": "RX", "vocabulary:vocab_grade_5_fractions": "RY",
    "vocabulary:vocab_grade_5_geometry": "RZ", "vocabulary:vocab_grade_5_data": "R2",
    "vocabulary:vocab_grade_5_algebra": "R3", "vocabulary:vocab_grade_5_measurement": "R4",
    "vocabulary:vocab_grade_6_operations": "R5", "vocabulary:vocab_grade_6_fractions": "R6",
    "vocabulary:vocab_grade_6_geometry": "R7", "vocabulary:vocab_grade_6_data": "R8",
    "vocabulary:vocab_grade_6_algebra": "R9", "vocabulary:vocab_grade_6_measurement": "SA",
    // counting_mixed
    "counting_mixed:counting_all": "SE",
    // frac_dec_mixed
    "frac_dec_mixed:fractions_all": "SW", "frac_dec_mixed:decimals_all": "SX", "frac_dec_mixed:conversions_all": "SY",
    "frac_dec_mixed:fdp_all": "SZ",
    // geo_mixed
    "geo_mixed:geometry_all": "TA", "geo_mixed:measurement_all": "TB", "geo_mixed:geo_meas_all": "TC",
    // data_mixed
    "data_mixed:data_stats_all": "TG",
    // algebra_mixed
    "algebra_mixed:patterns_all": "TP", "algebra_mixed:algebra_all": "TQ", "algebra_mixed:order_ops_all": "TR",
    "algebra_mixed:placevalue_all": "TS", "algebra_mixed:number_sense_all": "TT",
    "algebra_mixed:number_theory_all": "TU", "algebra_mixed:algebraic_all": "TV",
    // all_mixed
    "all_mixed:all_domains_mixed": "TW", "all_mixed:grade_k_mixed": "TX", "all_mixed:grade_1_mixed": "TY",
    "all_mixed:grade_2_mixed": "TZ", "all_mixed:grade_3_mixed": "T2", "all_mixed:grade_4_mixed": "T3",
    "all_mixed:grade_5_mixed": "T4", "all_mixed:grade_6_mixed": "T5",
    // ---- P4 appends, 2026-09-20 (owner ruling R1). APPEND ONLY, never reorder. ----
    "addition:add_column_multi": "T6", "addition:add_missing_digit": "T7",
    "addition:fact_family_sort": "T8",
    "subtraction:sub_across_zeros": "T9", "subtraction:sub_missing_digit": "UA",
    "subtraction:sub_check_by_adding": "UB",
    "multiplication:repeated_add_to_mult": "UC", "multiplication:equal_or_unequal_groups": "UD",
    "multiplication:mult_zeros": "UE", "multiplication:mult_placeholder_zero": "UF",
    "multiplication:mult_missing_digit": "UG",
    "division:share_into_groups": "UH", "division:div_equation_parts": "UJ",
    "division:div_zero_in_quotient": "UK", "division:remainder_too_big": "UL",
    "division:div_check_by_multiplying": "UM", "division:div_fix_estimate": "UN",
    "number_ops_mixed:which_sign": "UP", "number_ops_mixed:missing_factor_or_addend": "UQ",
    // ---- P9 appends, 2026-09-25 (place-value-rounding.md §18). APPEND ONLY, never reorder. ----
    "placevalue:unit_form": "UR",
    "number_sense:between_tens": "US", "number_sense:place_on_number_line": "UT",
    // ---- 2026-09-25 appends (owner): count by 1-12, number patterns with a rule. APPEND ONLY. ----
    "multiplication:count_by_tables": "UU", "patterns:number_patterns_rule": "UV",
    // ---- P10 appends, 2026-09-25 (time + money, design/research/time-money.md §18). APPEND ONLY. ----
    // Pinned at the codes the auto assigner gave after the P9 and count-by appends above.
    "measurement:clock_parts": "UW", "measurement:time_fives_ring": "UX", "measurement:time_sense": "UY",
    "measurement:elapsed_find_start": "UZ", "measurement:coin_value": "U2", "measurement:money_notation": "U3",
    "measurement:money_change": "U4", "measurement:money_compare": "U5",
    // ---- 2026-09-25 appends (owner): round on a number line to thousands and beyond. APPEND ONLY. ----
    // Pinned at the codes the auto assigner gave them.
    "number_sense:round_nl_thousands": "U6", "number_sense:round_nl_ten_thousands": "U7",
    "number_sense:round_nl_hundred_thousands": "U8",
    // ---- 2026-10-17: number_chart_fill pinned at the code it already had, then the PRESET skills
    // (skill-presets.js), pinned at the codes the auto assigner gave them (VH was a dropped draft preset and
    // stays unused). APPEND ONLY. ----
    "composing:number_chart_fill": "U9",
    "multiplication:mult_2by1_column": "VA", "multiplication:mult_3by1_column": "VB",
    "multiplication:mult_2by2_standard": "VC", "multiplication:mult_chart_shade": "VD",
    "multiplication:mult_chart_pattern": "VE", "multiplication:mult_chart_headers": "VF",
    "multiplication:mult_multiples_of_ten": "VG",
    "division:div_2by1_long": "VJ", "division:div_3by1_long": "VK", "division:div_4by1_long": "VL",
    "division:div_3by2_long": "VM", "fractions:compare_to_half": "VN",
    "placevalue:expanded_notation": "VP", "number_sense:near_doubles": "VQ",
    // ---- 2026-10-17 PRESET skills, batch 2 (owner: every "ask owner" row is a preset). Pinned at the codes the
    // auto assigner gave them, except write_numbers_in_words, moved off VH (the dropped draft keeps VH unused). APPEND ONLY. ----
    "multiplication:mult_break_apart": "VV", "multiplication:area_model_2by1": "VW", "multiplication:area_model_3by1": "VX",
    "multiplication:mult_arrays": "V2",
    "multiplication:mult_equal_groups": "V3", "multiplication:mult_by_ten": "V4", "multiplication:mult_by_hundred": "V5",
    "multiplication:count_by_2s": "V6", "multiplication:count_by_3s": "V7", "multiplication:count_by_4s": "V8",
    "multiplication:count_by_5s": "V9", "multiplication:count_by_6s": "WA", "multiplication:count_by_7s": "WB",
    "multiplication:count_by_8s": "WC", "multiplication:count_by_9s": "WD", "multiplication:count_by_10s": "WE",
    "multiplication:count_by_11s": "WF", "multiplication:count_by_12s": "WG",
    "division:div_sharing_word_problems": "WJ", "division:div_grouping_word_problems": "WK",
    "subtraction:sub_wp_compare": "VT",
    "subtraction:sub_wp_start_unknown": "VU", "integers:add_negative": "WM", "integers:sub_negative": "WN",
    "fractions:identify_fraction_nl": "WP", "fractions:write_fraction_nl": "WQ", "fractions:compare_fractions_nl": "WR",
    "fractions:equivalent_or_not": "WS", "fractions:simplify_with_gcf": "WT", "fraction_operations:unit_frac_div_whole": "WU",
    "fraction_operations:whole_div_unit_frac": "WV", "decimals:div_decimal_by_whole": "WW", "decimals:div_by_decimal": "WX",
    "decimals:round_to_tenth": "WY", "decimals:round_to_hundredth": "WZ", "conversions:ratio_part_to_part": "W2",
    "conversions:ratio_simplest_form": "W4", "conversions:ratio_equivalent_or_not": "W5",
    "area_perimeter:area_missing_side": "W6", "area_perimeter:perimeter_missing_side": "W7", "area_perimeter:volume_missing_edge": "W8",
    "area_perimeter:composite_area_perimeter": "W9", "angles_lines:angles_in_right_angle": "XA", "angles_lines:angles_on_straight_line": "XB",
    "angles_lines:angles_around_point": "XC", "coordinates:coordinates_read_q1": "XD", "coordinates:coordinates_plot_q1": "XE",
    "coordinates:coordinates_read_all": "Y2", "coordinates:coordinates_plot_all": "Y3", "coordinates:reflect_x_axis": "XF",
    "coordinates:reflect_y_axis": "XG", "coordinates:rotate_half_turn": "XH", "coordinates:rotate_quarter_turn": "XJ",
    "coordinates:rotate_three_quarter_turn": "XK", "coordinates:translate_right_up": "XL", "coordinates:translate_left_up": "XM",
    "coordinates:translate_right_down": "XN", "coordinates:translate_left_down": "XP", "graphs:pictograph_how_many_more": "X5",
    "graphs:bar_graph_how_many_more": "X6", "graphs:tally_how_many_more": "X7", "data_analysis:box_plot_quartiles": "X8",
    "algebra:solve_x_plus_a": "X9", "algebra:solve_x_minus_a": "YA", "algebra:solve_ax_eq_b": "YB",
    "algebra:solve_x_div_a": "YC", "algebra:solve_ax_plus_b": "YD", "algebra:solve_ax_minus_b": "YE",
    "algebra:solve_x_div_a_plus_b": "YF", "algebra:solve_bracket_div": "YG", "algebra:write_equation_story": "YH",
    "algebra:factor_out_gcf": "YJ", "algebra:function_table_find_rule": "YK", "algebra:function_table_find_inputs": "YL",
    "order_of_operations:square_numbers": "YM", "order_of_operations:cube_numbers": "YN",     "number_sense:reasonable_quotients": "YU", "placevalue:digit_value_unit_form": "YP",
    "placevalue:digit_value_notation": "YQ", "placevalue:count_pv_disks": "YR", "composing:write_numbers_in_words": "Y5",
    "measurement:count_notes": "XQ", "measurement:count_notes_and_coins": "XR", "measurement:convert_feet_to_inches": "XS",
    "measurement:convert_yards_to_feet": "XT", "measurement:convert_yards_to_inches": "XU", "measurement:convert_miles_to_feet": "XV",
    "measurement:convert_cm_to_mm": "XW", "measurement:convert_m_to_cm": "XX", "measurement:convert_m_to_mm": "XY",
    "measurement:convert_km_to_m": "XZ", "measurement:clock_hands": "X2", "measurement:minutes_by_fives_all": "Y4",
    "measurement:order_notes": "X3", "measurement:money_amount_in_words": "X4", "number_theory:sort_prime_composite": "YV",
    "number_theory:list_multiples": "YW", "number_theory:missing_multiples": "YX", "number_theory:common_factors": "YY",
    "number_theory:common_multiples": "YZ",
    // ---- 2026-10-23 SU-C pilot preset (2-digit − 1-digit, no regrouping). Pinned at Y6, the first free code after
    // Y5, NOT the auto assigner's VH (a dropped draft keeps VH unused). APPEND ONLY. ----
    "subtraction:sub_2d_1d": "Y6",
    // ---- 2026-10-30 detailed lesson 7 presets (3.OA.D.8, two-step stories). Pinned at ZA-ZE, an unused range, NOT the
    // auto assigner's VH (a dropped draft) and not Y7-Y9 (left to the parallel lesson-6 lane). APPEND ONLY. ----
    "algebra:two_step_mult_div_first": "ZA", "algebra:two_step_add_then_mult": "ZB", "algebra:two_step_add_then_div": "ZC",
    "algebra:two_step_letter_equation": "ZD", "algebra:two_step_estimate_check": "ZE",
    // ---- 2026-10-30 detailed lesson 6 presets (placevalue:value form "times", 4.NBT.A.1). Y7-Y9, the next free codes
    // after Y6. APPEND ONLY. ----
    "placevalue:ten_times_value": "Y7", "placevalue:one_tenth_value": "Y8", "placevalue:ten_times_story": "Y9",
    // ---- 2026-10-31 facts card Q4 preset (division facts, long-division form). ZF, the next free code after ZE (NOT the
    // auto assigner's VH, a dropped draft). APPEND ONLY. ----
    "division:div_facts_long": "ZF",
    "patterns:notice_patterns": "ZW",
    "patterns:growing_shape_patterns": "ZX",
    "patterns:pattern_features": "ZY",
    "patterns:follow_given_rule": "ZZ",
    "vocabulary:vocab_grade_pictures": "VS",
    "vocabulary:vocab_pick3_words": "VZ",
    // ---- 2026-11-12 chartwindow card preset (hundreds_chart_fill band 120). ZG, the next free code after ZF (ZW-ZZ
    // are taken by the lf-algebra lane). APPEND ONLY. ----
    "composing:chart_to_120": "ZG",
    // ---- 2026-11-14 lane lf-ops t15 presets (mult_facts / div_facts at "Tables to 15 x 15"). ZH and ZJ (no I or O in a code), the next free codes
    // after ZG. APPEND ONLY. ----
    "multiplication:mult_facts_15": "ZH", "division:div_facts_15": "ZJ",
    // ---- 2026-11-20 lane lf-ops sizes presets (card mult-sizes: the missing multiplication size pairs). ZK-ZP, the next free
    // codes after ZJ (NOT the auto assigner's VH, a dropped draft). APPEND ONLY. ----
    "multiplication:mult_4by1_column": "ZK", "multiplication:mult_3by2_standard": "ZL", "multiplication:area_model_4by1": "ZM",
    "multiplication:area_model_2by2": "ZN", "multiplication:area_model_3by2": "ZP",
    // ---- 2026-12-31 preset (placevalue:compare, "Numbers to" 10,000,000 alone). ZQ, the next free code after ZP. APPEND ONLY. ----
    "placevalue:compare_to_ten_million": "ZQ",
    // ---- 2026-11-20 lane lf-algebra multiply-three card: the skill and its two presets. ZR, ZS, ZT, the next free codes after ZQ
    // (re-taken at the 2026-12-31 merge, process rule 14). APPEND ONLY. ----
    "multiplication:multiply_three_numbers": "ZR", "multiplication:mult_three_two_ways": "ZS", "multiplication:mult_three_missing_factor": "ZT",
    // ---- 2026-11-20 lane lf-algebra, mixed-partition card: the skill and its two presets (mnTask compose / name). ZU, ZV, Z2, the
    // next free codes after ZT (re-taken at the 2026-12-31 merge, process rule 14). APPEND ONLY. ----
    "fractions:mixed_numbers_intro": "ZU", "fractions:write_mixed_from_parts": "ZV", "fractions:name_mixed_from_model": "Z2",
    // ---- 2027-01-01 common-lists card: the host and its preset. 2A, 2B (Z3-Z9 are left to the parallel lane; the codes wrap after Z9,
    // ws-code-tail). APPEND ONLY. ----
    "number_theory:common_lists": "2A", "number_theory:common_factors_write_lists": "2B",
    // ---- 2027-01-01 square-cube card: the skill and its five presets (sqTask). Z3 to Z8, the next free codes after Z2. APPEND ONLY. ----
    "number_theory:square_and_cube_numbers": "Z3", "number_theory:square_number_arrays": "Z4", "number_theory:cube_number_blocks": "Z5",
    "number_theory:is_it_square": "Z6", "number_theory:write_as_power": "Z7", "number_theory:is_it_cube": "Z8",
};

// Per-category positional order (index = the number used by settings codes, MX- codes and
// compact mixed-mode bitfields).
export const FROZEN_CATEGORY_ORDER = {
    "counting": [
        "count_objects", "count_sequence", "number_seq_fill", "mixed_counting",
    ],
    "comparing": [
        "compare_groups", "compare_objects", "classify_count", "mixed_comparing",
    ],
    "composing": [
        "number_bonds", "make_ten", "teen_compose", "tens_foundation_visual", "hundreds_chart_fill",
        "ten_frame_build", "ten_frame_build_teen", "base10_build", "base10_regroup", "base10_build_hundreds",
        "odd_even", "select_even_odd", "number_word_form", "fraction_number_line", "whole_as_fraction",
        "compose_whole", "mixed_composing",
    ],
    "counting_mixed": [
        "counting_all",
    ],
    "addition": [
        "add_facts", "add_sub_10s", "add_sub_100s", "add", "add_word_problems", "add_word_problems_plain",
        "add_sub_fact_family", "number_families_add", "number_families_add_med", "number_families_add_hard",
        "add_three", "comparison_word", "equal_sign", "add_5_pictures", "add_10_no_regroup", "add_10_regroup",
        "add_10_mixed", "add_20_no_regroup", "add_20_regroup", "add_20_mixed", "add_50_no_regroup", "add_50_regroup",
        "add_50_mixed", "add_100_no_regroup", "add_100_regroup", "add_100_mixed", "add_1k_no_regroup",
        "add_1k_regroup", "add_1k_mixed", "add_10k_no_regroup", "add_10k_regroup", "add_10k_mixed",
        "add_100k_no_regroup", "add_100k_regroup", "add_100k_mixed", "add_1m_no_regroup", "add_1m_regroup",
        "add_1m_mixed", "add_wp_10", "add_wp_10_plain", "add_wp_20", "add_wp_20_plain", "add_wp_50",
        "add_wp_50_plain", "add_wp_100", "add_wp_100_plain", "add_wp_1k", "add_wp_1k_plain", "add_wp_10k",
        "add_wp_10k_plain", "add_wp_100k", "add_wp_100k_plain", "add_wp_1m", "add_wp_1m_plain", "nl_add",
        "number_line_add", "cloze_addition", "mixed_addition",
        // P4 appends, 2026-09-20 (owner ruling R1) — APPEND ONLY.
        "add_column_multi", "add_missing_digit", "fact_family_sort",
    ],
    "subtraction": [
        "sub_facts", "subtract", "sub_word_problems", "sub_word_problems_plain", "missing_add_sub", "sub_5_pictures",
        "unknown_start_wp", "sub_10_no_regroup", "sub_10_regroup", "sub_10_mixed", "sub_20_no_regroup",
        "sub_20_regroup", "sub_20_mixed", "sub_50_no_regroup", "sub_50_regroup", "sub_50_mixed", "sub_100_no_regroup",
        "sub_100_regroup", "sub_100_mixed", "sub_1k_no_regroup", "sub_1k_regroup", "sub_1k_mixed",
        "sub_10k_no_regroup", "sub_10k_regroup", "sub_10k_mixed", "sub_100k_no_regroup", "sub_100k_regroup",
        "sub_100k_mixed", "sub_1m_no_regroup", "sub_1m_regroup", "sub_1m_mixed", "sub_wp_10", "sub_wp_10_plain",
        "sub_wp_20", "sub_wp_20_plain", "sub_wp_50", "sub_wp_50_plain", "sub_wp_100", "sub_wp_100_plain", "sub_wp_1k",
        "sub_wp_1k_plain", "sub_wp_10k", "sub_wp_10k_plain", "sub_wp_100k", "sub_wp_100k_plain", "sub_wp_1m",
        "sub_wp_1m_plain", "nl_sub", "number_line_sub", "mixed_add_sub", "mixed_subtraction",
        // P4 appends, 2026-09-20 (owner ruling R1) — APPEND ONLY.
        "sub_across_zeros", "sub_missing_digit", "sub_check_by_adding",
    ],
    "multiplication": [
        "mult_facts", "multiply", "arrays_groups", "dot_array_mult", "mult_properties", "mult_word_problems",
        "mult_word_problems_plain", "mult_comparison", "mult_comparison_plain", "area_model_mult",
        "area_model_mult_hard", "mult_div_fact_family", "number_families_mult", "number_families_mult_med",
        "number_families_mult_hard", "mult_chart", "mult_chart_easy", "mult_chart_medium", "mult_chart_hard",
        "nl_mult", "mixed_multiplication",
        // P4 appends, 2026-09-20 (owner ruling R1) — APPEND ONLY.
        "repeated_add_to_mult", "equal_or_unequal_groups", "mult_zeros", "mult_placeholder_zero",
        "mult_missing_digit",
        // 2026-09-25 append — APPEND ONLY.
        "count_by_tables",
    ],
    "division": [
        "div_facts", "divide", "div_remainders", "div_word_problems", "div_word_problems_plain",
        "remainder_interpret", "remainder_contexts", "box_division_easy", "box_division_hard", "area_model_div_2by1",
        "area_model_div_3by1", "long_div_2digit", "missing_mult_div", "nl_div", "mixed_mult_div", "mixed_division",
        // P4 appends, 2026-09-20 (owner ruling R1) — APPEND ONLY.
        "share_into_groups", "div_equation_parts", "div_zero_in_quotient", "remainder_too_big",
        "div_check_by_multiplying", "div_fix_estimate",
    ],
    "integers": [
        "number_line_int", "compare_int", "add_int", "sub_int", "order_negatives", "integer_nl_drag",
        "mixed_integers", "abs_value", "opposite_numbers", "ordering_rationals",
    ],
    "number_ops_mixed": [
        "mixed", "word_problems_mixed", "word_problems_mixed_plain", "number_families_mixed",
        "number_families_mixed_med", "number_families_mixed_hard", "operations_all",
        // P4 appends, 2026-09-20 (owner ruling R1) — APPEND ONLY.
        "which_sign", "missing_factor_or_addend",
    ],
    "fractions": [
        "identify", "write_fraction", "shade_fraction", "equiv_frac_visual", "equiv_frac_nv", "select_equiv_frac",
        "equivalent", "fraction_of_set", "fraction_of_set_hard", "compare", "simplify", "improper_mixed",
        "mixed_improper_visual", "mixed_fractions", "compose_target_frac", "identify_nv", "fraction_of_set_nv",
        "fraction_of_set_hard_nv", "order_fractions", "order_frac_numline", "benchmark_fractions", "compare_frac_lcd",
        "graph_fractions", "round_fractions", "fraction_bar_ops", "fraction_nl_drag", "mixed_nl_drag",
    ],
    "fraction_operations": [
        "add_fractions_like", "sub_fractions_like", "add_mixed_like", "sub_mixed_like", "mult_frac_whole",
        "decompose_fractions", "frac_word_problems", "frac_word_problems_plain", "frac_10_100", "add_frac_unlike",
        "sub_frac_unlike", "add_mixed_unlike", "sub_mixed_unlike", "add_frac_like_nv", "sub_frac_like_nv",
        "add_frac_unlike_nv", "sub_frac_unlike_nv", "add_mixed_like_nv", "sub_mixed_like_nv", "add_mixed_unlike_nv",
        "sub_mixed_unlike_nv", "mult_frac_whole_nv", "decompose_frac_nv", "frac_10_100_nv", "mult_frac_frac_nv",
        "div_unit_frac_nv", "frac_as_div_nv", "frac_as_div_word", "mult_scaling_nv", "mult_frac_frac",
        "div_unit_fraction", "frac_as_division", "mult_scaling", "frac_mult_word", "frac_mult_word_plain",
        "frac_word_mixed", "frac_word_mixed_plain", "mixed_fraction_ops", "estimate_frac_ops",
    ],
    "decimals": [
        "add_decimal", "sub_decimal", "mult_decimal", "div_decimal", "compare_decimal", "compare_thousandths",
        "round_decimals", "round_thousandths", "order_decimals", "decimal_nl_drag", "mixed_decimals",
    ],
    "conversions": [
        "f_to_d", "d_to_f", "f_to_p", "p_to_f", "d_to_p", "p_to_d", "percent_visual", "percent_of_number",
        "find_whole_from_pct", "order_fdp", "ratio_intro", "unit_rate_intro", "double_num_line", "mixed_conversions",
        "equiv_ratios", "ratio_tables",
    ],
    "frac_dec_mixed": [
        "fractions_all", "decimals_all", "conversions_all", "fdp_all",
    ],
    "shapes_early": [
        "name_2d_shapes", "name_3d_shapes", "shape_name_match_2d", "shape_name_match_3d", "shape_positions",
        "shape_corners_count", "count_edges_faces_vertices", "count_sides_vertices_2d", "order_objects_length",
        "measure_nonstandard", "compose_shapes", "compose_hexagon", "compose_rect_from_squares", "partition_shapes",
        "shape_attributes", "compose_from_attributes", "mixed_shapes_early",
    ],
    "area_perimeter": [
        "perimeter_intro", "area_unit_squares", "perimeter_grid", "perimeter", "area", "area_perimeter",
        "area_distributive_visual", "area_triangle", "area_polygon_decompose", "composite_shapes", "volume",
        "volume_composite", "mixed_area_perimeter",
    ],
    "angles_lines": [
        "identify_angles", "measure_angles", "identify_lines", "symmetry", "place_symmetry_lines", "additive_angles",
        "mixed_angles_lines",
    ],
    "shapes_classify": [
        "classify_triangles", "classify_quads", "hotspot_quads", "net_identify", "cross_section_3d", "mixed_shapes",
    ],
    "coordinates": [
        "coordinate_q1", "coordinate_all", "coordinate_graph", "coord_distance_q1", "coord_polygon",
        "net_surface_area", "geo_reflect", "geo_rotate", "geo_translate", "mixed_coordinates",
    ],
    "measurement": [
        "time_hour", "time_half_hour", "time_quarter", "time_5min", "time_1min", "time_analog_digital",
        "time_match_clock", "order_clocks_analog_asc", "order_clocks_analog_desc", "order_clocks_digital_asc",
        "order_clocks_digital_desc", "elapsed_30min", "elapsed_hour", "elapsed_15min", "elapsed_mixed",
        "elapsed_find_duration", "elapsed_visual_easy", "elapsed_visual_medium", "elapsed_visual_hard",
        "heavier_lighter_visual", "pictograph_intro", "bar_graph_intro", "reading_ruler", "reading_ruler_hard",
        "money_count", "money", "equiv_coin_sets", "enough_money", "make_change_least_coins", "temperature",
        "capacity", "unit_conversions", "length_customary", "length_metric", "unit_conversion_word",
        "mass_volume_liquid", "estimate_length", "mixed_measurement", "mixed_time",
        // P10 appends, 2026-09-25 — APPEND ONLY.
        "clock_parts", "time_fives_ring", "time_sense", "elapsed_find_start", "coin_value", "money_notation",
        "money_change", "money_compare",
    ],
    "geo_mixed": [
        "geometry_all", "measurement_all", "geo_meas_all",
    ],
    "graphs": [
        "bar_graph", "build_bar_graph", "pictograph", "build_pictograph", "tally_chart", "line_plot", "line_plot_g2",
        "line_plot_fractions", "pie_chart", "mixed_graphs",
    ],
    "data_analysis": [
        "mean", "median", "mode", "range", "box_plot_intro", "histogram_read", "mad", "statistical_question",
        "mixed_data_analysis",
    ],
    "probability": [
        "probability_basic", "mixed_probability",
    ],
    "data_mixed": [
        "data_stats_all",
    ],
    "patterns": [
        "seq_2", "seq_5", "seq_10", "count_by_fill", "skip_count_line", "skip_count_grid", "count_by_step_up",
        "count_by_step_down", "count_by_powers_of_10", "double", "halve", "shape_pattern", "number_pattern",
        "pattern_relationship", "mixed_patterns",
        // 2026-09-25 append — APPEND ONLY.
        "number_patterns_rule",
    ],
    "algebra": [
        "tape_diagram", "tape_diagram_plain", "multi_step_word", "multi_step_word_plain", "solve_unknown",
        "balance_addsub", "write_expression", "evaluate_expression", "evaluate_expression_hard", "inequalities",
        "combine_like_terms", "distributive_expr", "function_table_easy", "function_table_hard", "algebra_word_mixed",
        "algebra_word_mixed_plain", "solve_eq_addsub", "solve_eq_multdiv", "solve_eq_twostep", "write_equation",
        "build_expr_addsub", "build_expr_multdiv", "mixed_algebra",
    ],
    "order_of_operations": [
        "oop_easy", "oop_medium", "oop_hard", "two_ops_no_paren", "three_ops_no_paren", "multi_ops_no_paren",
        "paren_simple", "paren_multi", "nested_complex", "exponents_simple", "compare_expressions", "mixed_order_ops",
    ],
    "placevalue": [
        "more_less_10", "more_less_100", "place_value_disks", "pv_disks_build", "pv_digit_drag", "number_word_names",
        "place_value_10x", "identify", "value", "compare", "expand", "combine", "order_least_to_greatest",
        "order_greatest_to_least", "mixed_placevalue",
        // P9 appends, 2026-09-25 — APPEND ONLY.
        "unit_form",
    ],
    "number_sense": [
        "rounding_visual", "nearest_10", "nearest_100", "nearest_1000", "nearest_10000", "nearest_100000",
        "nearest_million", "round_sort_10", "round_sort_100", "round_sort_1000", "round_sort_10000",
        "round_sort_100000", "round_sort_million", "round_sort_tenths", "round_sort_hundredths", "estimate_sum",
        "estimate_diff", "estimate_sums_diffs", "estimate_products", "estimate_quotient", "rounding_table",
        "make_a_ten", "doubles_near_doubles", "compensation", "mixed_number_sense",
        // P9 appends, 2026-09-25 — APPEND ONLY.
        "between_tens", "place_on_number_line",
        // 2026-09-25 appends (owner: round on a number line to thousands and beyond) — APPEND ONLY.
        "round_nl_thousands", "round_nl_ten_thousands", "round_nl_hundred_thousands",
    ],
    "number_theory": [
        "prime_composite", "factors_identify", "factor_tchart_easy", "factor_tchart_medium", "factor_tchart_hard",
        "factor_links_easy", "factor_links_medium", "factor_links_hard", "multiples", "gcf_easy", "gcf_hard", "lcm",
        "divisibility_sort", "mixed_number_theory",
    ],
    "algebra_mixed": [
        "patterns_all", "algebra_all", "order_ops_all", "placevalue_all", "number_sense_all", "number_theory_all",
        "algebraic_all",
    ],
    "all_mixed": [
        "all_domains_mixed", "custom_mixed", "grade_k_mixed", "grade_1_mixed", "grade_2_mixed", "grade_3_mixed",
        "grade_4_mixed", "grade_5_mixed", "grade_6_mixed",
    ],
    "vocabulary": [
        "vocab_grade_K", "vocab_grade_1", "vocab_grade_2", "vocab_grade_3", "vocab_grade_4", "vocab_grade_5",
        "vocab_grade_6", "vocab_grade_K_operations", "vocab_grade_K_counting", "vocab_grade_K_geometry",
        "vocab_grade_K_data", "vocab_grade_K_algebra", "vocab_grade_K_measurement", "vocab_grade_1_operations",
        "vocab_grade_1_counting", "vocab_grade_1_geometry", "vocab_grade_1_data", "vocab_grade_1_algebra",
        "vocab_grade_1_measurement", "vocab_grade_2_operations", "vocab_grade_2_counting", "vocab_grade_2_fractions",
        "vocab_grade_2_geometry", "vocab_grade_2_data", "vocab_grade_2_algebra", "vocab_grade_2_measurement",
        "vocab_grade_3_operations", "vocab_grade_3_fractions", "vocab_grade_3_geometry", "vocab_grade_3_data",
        "vocab_grade_3_algebra", "vocab_grade_3_measurement", "vocab_grade_4_operations", "vocab_grade_4_fractions",
        "vocab_grade_4_geometry", "vocab_grade_4_data", "vocab_grade_4_algebra", "vocab_grade_4_measurement",
        "vocab_grade_5_operations", "vocab_grade_5_fractions", "vocab_grade_5_geometry", "vocab_grade_5_data",
        "vocab_grade_5_algebra", "vocab_grade_5_measurement", "vocab_grade_6_operations", "vocab_grade_6_fractions",
        "vocab_grade_6_geometry", "vocab_grade_6_data", "vocab_grade_6_algebra", "vocab_grade_6_measurement",
    ],
};
