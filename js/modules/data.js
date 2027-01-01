// Data constants - DOMAINS, SKILLS, SKILL_CODES, DEFAULT_TABLES, GRADE system
import { FROZEN_SKILL_CODES, FROZEN_CATEGORY_ORDER } from './skill-codes-frozen.js';

// Google API Configuration
export const GOOGLE_CLIENT_ID = localStorage.getItem('mathquest_google_client_id') || '';

export const DEFAULT_TABLES = Array.from({ length: 12 }, (_, i) => i + 1);

// ===== GRADE LEVEL SYSTEM (CCSS-aligned) =====
export const GRADE_COLORS = {
    'K': { bg: '#26C6DA', text: '#fff', label: 'Kindergarten' },
    1: { bg: '#29B6F6', text: '#fff', label: 'Grade 1' },
    2: { bg: '#66BB6A', text: '#fff', label: 'Grade 2' },
    3: { bg: '#FDD835', text: '#333', label: 'Grade 3' },
    4: { bg: '#FFA726', text: '#fff', label: 'Grade 4' },
    5: { bg: '#EF5350', text: '#fff', label: 'Grade 5' },
    6: { bg: '#AB47BC', text: '#fff', label: 'Grade 6' },
    7: { bg: '#78909C', text: '#fff', label: 'Grade 7' },
    'M': { bg: '#9E9E9E', text: '#fff', label: 'Mixed' }
};

// CCSS-aligned grade for every skill. Category-prefixed keys resolve collisions
// (e.g. "identify" exists in both fractions and placevalue).
export const SKILL_GRADES = {
    // Counting & Cardinality (K-3)
    'count_objects': 'K', 'count_sequence': 'K',
    'compare_groups': 'K', 'compare_objects': 'K', 'classify_count': 'K',
    'number_bonds': 'K', 'make_ten': 'K', 'teen_compose': 'K',
    // Phase 5 batch 1: K-2 MAP early-band skills
    'add_5_pictures': 'K', 'sub_5_pictures': 'K',
    'heavier_lighter_visual': 'K', 'pictograph_intro': 1,
    'tens_foundation_visual': 'K', 'bar_graph_intro': 'K', 'shape_corners_count': 'K',
    // PDF gap-fill: drag-build manipulatives (ten frame + base-10 blocks)
    'ten_frame_build': 'K', 'ten_frame_build_teen': 'K',
    'base10_build': 1, 'base10_regroup': 2, 'base10_build_hundreds': 2,
    // Phase 5 batch 2: mid-band MAP skills
    'hundreds_chart_fill': 1, 'unknown_start_wp': 2,
    // O6 AP1 (owner, 2026-09-25): the chart of the hundreds (Grade 2) and the thousands (Grades 3-4)
    'number_chart_fill': 'M',
    'count_edges_faces_vertices': 2, 'coord_distance_q1': 5,
    'count_sides_vertices_2d': "M",
    // Phase 5 batch 3: mid-to-high band MAP skills
    'perimeter_intro': 3,          // AP2 round 3: 3.MD.D.8 is Grade 3 (critic round 4)
    'unit_conversion_word': 4,
    'box_plot_intro': 5,
    'histogram_read': 6, 'ratio_intro': 6, 'unit_rate_intro': 6, 'double_num_line': 6,
    // Phase 5 batch 4: geometry-heavy MAP skills (final batch)
    'area_distributive_visual': 4,
    'area_triangle': 6, 'area_polygon_decompose': 6,
    'coord_polygon': 6, 'net_surface_area': 6,
    'net_identify': 5, 'cross_section_3d': 6, 'compose_from_attributes': 'M',
    'more_less_10': 1, 'more_less_100': 2,
    'odd_even': 2, 'number_word_form': 2,
    // MAP gap fills (Phase 6) — multi-select-check & balance/remainder
    'select_even_odd': 2, 'select_equiv_frac': 4,
    'balance_addsub': 3, 'remainder_interpret': 4, 'remainder_contexts': 4,
    'frac_as_div_word': 5,
    'fraction_number_line': 3, 'whole_as_fraction': 3,
    // Number & Operations
    'add_three': 1, 'comparison_word': 1, 'equal_sign': 1,
    'mult_comparison': 4, 'mult_comparison_plain': 4, 'long_div_2digit': 5,
    'box_division_easy': 3, 'box_division_hard': 4,
    'nl_add': 1, 'nl_sub': 1, 'nl_mult': 3, 'nl_div': 3,
    'number_line_add': 1, 'number_line_sub': 1, 'dot_array_mult': 2,
    'add': 1, 'subtract': 1, 'add_facts': 1, 'sub_facts': 1,
    'add_sub_10s': 1, 'add_sub_fact_family': 1, 'number_families_add': 1, 'missing_add_sub': 1,
    'add_sub_100s': 2, 'add_word_problems': 2, 'add_word_problems_plain': 2, 'sub_word_problems': 2, 'sub_word_problems_plain': 2,
    'number_families_add_med': 2, 'number_families_add_hard': 2,
    'mixed_add_sub': 2, 'arrays_groups': 2, 'number_families_mixed': 2,
    // Explicit addition/subtraction by range & regrouping
    'add_10_no_regroup': 'K', 'add_10_regroup': 'K', 'add_10_mixed': 'K',
    'sub_10_no_regroup': 'K', 'sub_10_regroup': 'K', 'sub_10_mixed': 'K',
    'add_wp_10': 'K', 'sub_wp_10': 'K', 'add_wp_10_plain': 'K', 'sub_wp_10_plain': 'K',
    'add_20_no_regroup': 1, 'add_20_regroup': 1, 'add_20_mixed': 1,
    'sub_20_no_regroup': 1, 'sub_20_regroup': 1, 'sub_20_mixed': 1,
    'add_wp_20': 1, 'sub_wp_20': 1, 'add_wp_20_plain': 1, 'sub_wp_20_plain': 1,
    'add_50_no_regroup': 2, 'add_50_regroup': 2, 'add_50_mixed': 2,
    'sub_50_no_regroup': 2, 'sub_50_regroup': 2, 'sub_50_mixed': 2,
    'add_wp_50': 2, 'sub_wp_50': 2, 'add_wp_50_plain': 2, 'sub_wp_50_plain': 2,
    'add_100_no_regroup': 2, 'add_100_regroup': 2, 'add_100_mixed': 2,
    'sub_100_no_regroup': 2, 'sub_100_regroup': 2, 'sub_100_mixed': 2,
    'add_wp_100': 2, 'sub_wp_100': 2, 'add_wp_100_plain': 2, 'sub_wp_100_plain': 2,
    'add_1k_no_regroup': 3, 'add_1k_regroup': 3, 'add_1k_mixed': 3,
    'sub_1k_no_regroup': 3, 'sub_1k_regroup': 3, 'sub_1k_mixed': 3,
    'add_wp_1k': 3, 'sub_wp_1k': 3, 'add_wp_1k_plain': 3, 'sub_wp_1k_plain': 3,
    'add_10k_no_regroup': 4, 'add_10k_regroup': 4, 'add_10k_mixed': 4,
    'sub_10k_no_regroup': 4, 'sub_10k_regroup': 4, 'sub_10k_mixed': 4,
    'add_wp_10k': 4, 'sub_wp_10k': 4, 'add_wp_10k_plain': 4, 'sub_wp_10k_plain': 4,
    'add_100k_no_regroup': 5, 'add_100k_regroup': 5, 'add_100k_mixed': 5,
    'sub_100k_no_regroup': 5, 'sub_100k_regroup': 5, 'sub_100k_mixed': 5,
    'add_wp_100k': 5, 'sub_wp_100k': 5, 'add_wp_100k_plain': 5, 'sub_wp_100k_plain': 5,
    'add_1m_no_regroup': 5, 'add_1m_regroup': 5, 'add_1m_mixed': 5,
    'sub_1m_no_regroup': 5, 'sub_1m_regroup': 5, 'sub_1m_mixed': 5,
    'add_wp_1m': 5, 'sub_wp_1m': 5, 'add_wp_1m_plain': 5, 'sub_wp_1m_plain': 5,
    'multiply': 3, 'divide': 3, 'mult_facts': 3, 'div_facts': 3,
    'mult_word_problems': 3, 'mult_word_problems_plain': 3, 'div_word_problems': 3, 'div_word_problems_plain': 3, 'mult_div_fact_family': 3,
    'number_families_mult': 3, 'number_families_mult_med': 3,
    'missing_mult_div': 3, 'mixed_mult_div': 3, 'mult_properties': 3, 'mult_chart': 3,
    'mult_chart_easy': 3, 'mult_chart_medium': 4, 'mult_chart_hard': 5,
    // 2026-09-25: count by 1-12 (3.OA.7 prep) and number patterns with a rule (3.OA.9 / 4.OA.5)
    'count_by_tables': 3, 'number_patterns_rule': 3,
    'number_families_mixed_med': 3, 'word_problems_mixed': 3, 'word_problems_mixed_plain': 3,
    'number_families_mult_hard': 4, 'number_families_mixed_hard': 4,
    'div_remainders': 4, 'area_model_mult': 4, 'area_model_div_2by1': 4,
    'area_model_mult_hard': 5, 'area_model_div_3by1': 5,
    // APPENDED 2026-09-20 (owner ruling R1) — the operations-facts-v2 ladder steps that needed
    // their own id. Grade is the CCSS standard the step first sits on, not the grade it can be
    // used in; a multi-grade step takes the grade it is first taught.
    'add_column_multi': 2,          // 2.NBT.B.6 — add up to four two-digit numbers
    'add_missing_digit': 3,         // reasoning form of 3.NBT.A.2 (fluent +/− within 1000)
    'fact_family_sort': 1,          // 1.OA.B.3 / 1.OA.C.6 — the + / − relationship
    'sub_across_zeros': 3,          // 3.NBT.A.2; extends to 4.NBT.B.4
    'sub_missing_digit': 3,         // reasoning form of 3.NBT.A.2
    'sub_check_by_adding': 3,       // 3.NBT.A.2 — check a difference with the inverse
    'repeated_add_to_mult': 2,      // 2.OA.C.4 — equal addends written as multiplication
    'equal_or_unequal_groups': 2,   // 2.OA.C.3 / 2.OA.C.4 — equal groups vs not
    'mult_zeros': 3,                // 3.NBT.A.3 — multiply one digit by multiples of ten
    'mult_placeholder_zero': 4,     // 4.NBT.B.5 — two-digit by two-digit
    'mult_missing_digit': 4,        // reasoning form of 4.NBT.B.5
    'share_into_groups': 3,         // 3.OA.A.2 — division as equal shares / equal groups
    'div_equation_parts': 3,        // 3.OA.A.2 — read and write a division equation
    'div_zero_in_quotient': 4,      // 4.NBT.B.6 — a place the divisor does not go into
    'remainder_too_big': 4,         // 4.NBT.B.6 — a remainder must be less than the divisor
    'div_check_by_multiplying': 4,  // 4.NBT.B.6 — "check using multiplication"
    'div_fix_estimate': 5,          // 5.NBT.B.6 — two-digit divisors, adjust the estimate
    'which_sign': 'M',              // spans + − × ÷; taught wherever two procedures collide
    'missing_factor_or_addend': 3,  // 3.OA.A.4 — determine the unknown in an equation
    // Integers
    'number_line_int': 6, 'compare_int': 6, 'add_int': 6, 'sub_int': 6,
    // Fraction Operations
    'add_fractions_like': 4, 'sub_fractions_like': 4, 'add_mixed_like': 4, 'sub_mixed_like': 4,
    'mult_frac_whole': 4, 'decompose_fractions': 4, 'frac_word_problems': 4, 'frac_word_problems_plain': 4, 'frac_10_100': 4,
    'add_frac_unlike': 5, 'sub_frac_unlike': 5, 'add_mixed_unlike': 5, 'sub_mixed_unlike': 5,
    'add_frac_like_nv': 4, 'sub_frac_like_nv': 4, 'add_mixed_like_nv': 4, 'sub_mixed_like_nv': 4,
    'add_frac_unlike_nv': 5, 'sub_frac_unlike_nv': 5, 'add_mixed_unlike_nv': 5, 'sub_mixed_unlike_nv': 5,
    'identify_nv': 3, 'fraction_of_set_nv': 3,
    'fraction_of_set_hard_nv': 4,
    'mult_frac_whole_nv': 4, 'decompose_frac_nv': 4, 'frac_10_100_nv': 4,
    'mult_frac_frac_nv': 5, 'div_unit_frac_nv': 5, 'frac_as_div_nv': 5, 'mult_scaling_nv': 5,
    'mixed_fraction_ops': 5,
    'mult_frac_frac': 5, 'div_unit_fraction': 5, 'frac_as_division': 5,
    'mult_scaling': 5, 'frac_mult_word': 5, 'frac_mult_word_plain': 5, 'frac_word_mixed': 4, 'frac_word_mixed_plain': 4,
    // Fractions (prefixed to avoid collision with placevalue)
    'fraction_bar_ops': 3,
    'fractions:identify': 3, 'write_fraction': 3, 'shade_fraction': 3, 'equiv_frac_visual': 3, 'equiv_frac_nv': 3, 'fraction_of_set': 3,
    'equivalent': 4, 'fractions:compare': 4, 'simplify': 4, 'improper_mixed': 4, 'mixed_improper_visual': 4, 'fraction_of_set_hard': 4,
    // Decimals
    'compare_decimal': 4, 'round_decimals': 5,
    'add_decimal': 5, 'sub_decimal': 5, 'mult_decimal': 5,
    'div_decimal': 6,
    // Fractions (new skills)
    'order_fractions': 4, 'order_frac_numline': 4, 'benchmark_fractions': 4,
    'compare_frac_lcd': 4, 'graph_fractions': 3, 'round_fractions': 4,
    'estimate_frac_ops': 5,
    // Compose-fraction-tiles widget skills (drag unit fractions to fill target)
    'compose_whole': 3, 'compose_target_frac': 4,
    // Decimals (new skills)
    'order_decimals': 5,
    // Conversions
    'f_to_d': 4, 'd_to_f': 4, 'f_to_p': 6, 'p_to_f': 6,
    'd_to_p': 6, 'p_to_d': 6, 'percent_visual': 6, 'percent_of_number': 6,
    'find_whole_from_pct': 6, 'order_fdp': 6,
    // Early Shapes (K-2)
    'name_2d_shapes': 'K', 'name_3d_shapes': 'K', 'shape_positions': 'K', 'compose_shapes': 'K',
    'shape_name_match_2d': 'M', 'shape_name_match_3d': 'M',
    'order_objects_length': 1, 'measure_nonstandard': 1, 'shape_attributes': 1,
    'partition_shapes': 1, 'estimate_length': 2,
    // Compose-shape-blocks widget skills (drag pattern blocks into target outline)
    'compose_hexagon': 1, 'compose_rect_from_squares': 2,
    // Geometry
    'additive_angles': 4, 'volume_composite': 5,
    'perimeter': 3, 'area': 3, 'area_unit_squares': 3, 'perimeter_grid': 3,
    'area_perimeter': 4, 'identify_angles': 4, 'measure_angles': 4,
    'identify_lines': 4, 'symmetry': 4, 'place_symmetry_lines': 4, 'classify_triangles': 4,
    'classify_quads': 5, 'coordinate_q1': 5, 'coordinate_graph': 5, 'volume': 5,
    'geo_reflect': 5, 'geo_rotate': 5, 'geo_translate': 5,
    'composite_shapes': 6, 'coordinate_all': 6,
    // Measurement
    'time_hour': 1, 'time_half_hour': 1,
    'time_quarter': 2, 'time_5min': 2, 'time_1min': 3,
    'time_analog_digital': 2, 'time_match_clock': 2,
    // P10 (ruling Q13): ordering clocks is grade 1-2 work (analog 1, digital 2).
    'order_clocks_analog_asc': 1, 'order_clocks_analog_desc': 1,
    'order_clocks_digital_asc': 2, 'order_clocks_digital_desc': 2,
    // P10 appends
    'clock_parts': 1, 'time_fives_ring': 2, 'time_sense': 2, 'elapsed_find_start': 3,
    'coin_value': 1, 'money_notation': 2, 'money_change': 3, 'money_compare': 2,
    'reading_ruler': 2, 'money_count': 2, 'money': 2,
    'equiv_coin_sets': 2, 'enough_money': 2, 'make_change_least_coins': 3,
    'elapsed_30min': 3, 'elapsed_hour': 3, 'elapsed_15min': 3,
    'elapsed_mixed': 3, 'elapsed_find_duration': 3,
    'elapsed_visual_easy': 3, 'elapsed_visual_medium': 3,
    'reading_ruler_hard': 3, 'temperature': 3,
    'elapsed_visual_hard': 4, 'capacity': 4, 'unit_conversions': 4,
    'mass_volume_liquid': 3,
    // Data & Statistics
    'tally_chart': 2,
    'bar_graph': 3, 'pictograph': 3, 'line_plot': 3,
    'build_bar_graph': 3, 'build_pictograph': 2,
    'line_plot_fractions': 4,
    'line_plot_g2': 2,
    'pie_chart': 5,
    'compare_thousandths': 5, 'round_thousandths': 5,
    'length_customary': 4, 'length_metric': 4,
    'mean': 6, 'median': 6, 'mode': 6, 'range': 6,
    'probability_basic': 6,
    // Grade 6 expansion — Ratios & Proportional Relationships (6.RP)
    'equiv_ratios': 6, 'ratio_tables': 6,
    // Grade 6 — The Number System (6.NS)
    'abs_value': 6, 'opposite_numbers': 6, 'ordering_rationals': 6,
    // Grade 6 — Expressions & Equations (6.EE)
    'combine_like_terms': 6, 'distributive_expr': 6,
    // Grade 6 — Statistics & Probability (6.SP)
    'mad': 6, 'statistical_question': 6,
    // Patterns
    'pattern_relationship': 5,
    'seq_2': 2, 'seq_5': 2, 'seq_10': 2, 'count_by_fill': 2,
    'skip_count_line': 2, 'skip_count_grid': 2, 'double': 2, 'halve': 2,
    'shape_pattern': 4, 'number_pattern': 4,
    // Grid-fill counting/sequencing skills (multi-grade)
    'number_seq_fill': 'M',
    'count_by_step_up': 'M', 'count_by_step_down': 'M',
    'count_by_powers_of_10': 'M',
    // Algebra
    'tape_diagram': 4, 'tape_diagram_plain': 4, 'multi_step_word': 4, 'multi_step_word_plain': 4, 'algebra_word_mixed': 4, 'algebra_word_mixed_plain': 4, 'function_table_easy': 4,
    'function_table_hard': 5,
    'solve_unknown': 6, 'write_expression': 6, 'evaluate_expression': 6, 'inequalities': 6,
    'solve_eq_addsub': 5, 'solve_eq_multdiv': 5, 'solve_eq_twostep': 6, 'write_equation': 6,
    'build_expr_addsub': 3, 'build_expr_multdiv': 4,
    // Order of Operations
    'oop_easy': 4, 'oop_medium': 5, 'oop_hard': 6,
    'two_ops_no_paren': 5, 'three_ops_no_paren': 5, 'multi_ops_no_paren': 5,
    'paren_simple': 5, 'paren_multi': 5, 'nested_complex': 6,
    'exponents_simple': 6, 'compare_expressions': 5, 'evaluate_expression_hard': 6,
    // Place Value (prefixed to avoid collision with fractions)
    'place_value_disks': 2, 'pv_disks_build': 2, 'pv_digit_drag': 4, 'number_word_names': 4, 'place_value_10x': 5, 'placevalue:identify': 2, 'value': 2,
    'placevalue:compare': 2, 'expand': 2, 'combine': 2,
    'unit_form': 2,
    // Ordering skills (multi-grade K-3)
    'order_least_to_greatest': 'M', 'order_greatest_to_least': 'M',
    'order_negatives': 6,
    // Number Sense
    'rounding_visual': 3, 'nearest_10': 3, 'nearest_100': 3, 'nearest_1000': 3, 'rounding_table': 3,
    'between_tens': 3, 'place_on_number_line': 2,
    'round_nl_thousands': 4, 'round_nl_ten_thousands': 4, 'round_nl_hundred_thousands': 4,
    'nearest_10000': 4, 'nearest_100000': 5, 'nearest_million': 5,
    'round_sort_10': 3, 'round_sort_100': 3,
    'round_sort_1000': 4, 'round_sort_10000': 4,
    'round_sort_100000': 5, 'round_sort_million': 5,
    'round_sort_tenths': 4, 'round_sort_hundredths': 5,
    'estimate_sum': 3, 'estimate_diff': 3,
    'estimate_sums_diffs': 3, 'estimate_products': 4, 'estimate_quotient': 4,
    'make_a_ten': 1, 'doubles_near_doubles': 1, 'compensation': 2,
    // Number Theory
    'prime_composite': 4, 'factors_identify': 4,
    'factor_tchart_easy': 4, 'factor_tchart_medium': 4, 'factor_tchart_hard': 4,
    'factor_links_easy': 4, 'factor_links_medium': 4, 'factor_links_hard': 4,
    'multiples': 4,
    'gcf_easy': 6, 'gcf_hard': 6, 'lcm': 6, 'divisibility_sort': 4,
    // Drag-onto-number-line family (nl-drag widget)
    'fraction_nl_drag': 3, 'decimal_nl_drag': 4, 'mixed_nl_drag': 4, 'integer_nl_drag': 6,
    // Reusable primitive demos (inline-cloze + image-hotspot)
    'cloze_addition': 2, 'hotspot_quads': 3,
    // Math Vocabulary (grade-level matching skills)
    'vocab_grade_K': 'K', 'vocab_grade_1': 1, 'vocab_grade_2': 2,
    'vocab_grade_3': 3, 'vocab_grade_4': 4, 'vocab_grade_5': 5, 'vocab_grade_6': 6,
    // Math Vocabulary (per-grade × per-domain variants)
    'vocab_grade_K_operations': 'K', 'vocab_grade_K_counting': 'K', 'vocab_grade_K_geometry': 'K',
    'vocab_grade_K_data': 'K', 'vocab_grade_K_algebra': 'K', 'vocab_grade_K_measurement': 'K',
    'vocab_grade_1_operations': 1, 'vocab_grade_1_counting': 1, 'vocab_grade_1_geometry': 1,
    'vocab_grade_1_data': 1, 'vocab_grade_1_algebra': 1, 'vocab_grade_1_measurement': 1,
    'vocab_grade_2_operations': 2, 'vocab_grade_2_counting': 2, 'vocab_grade_2_fractions': 2,
    'vocab_grade_2_geometry': 2, 'vocab_grade_2_data': 2, 'vocab_grade_2_algebra': 2,
    'vocab_grade_2_measurement': 2,
    'vocab_grade_3_operations': 3, 'vocab_grade_3_fractions': 3, 'vocab_grade_3_geometry': 3,
    'vocab_grade_3_data': 3, 'vocab_grade_3_algebra': 3, 'vocab_grade_3_measurement': 3,
    'vocab_grade_4_operations': 4, 'vocab_grade_4_fractions': 4, 'vocab_grade_4_geometry': 4,
    'vocab_grade_4_data': 4, 'vocab_grade_4_algebra': 4, 'vocab_grade_4_measurement': 4,
    'vocab_grade_5_operations': 5, 'vocab_grade_5_fractions': 5, 'vocab_grade_5_geometry': 5,
    'vocab_grade_5_data': 5, 'vocab_grade_5_algebra': 5, 'vocab_grade_5_measurement': 5,
    'vocab_grade_6_operations': 6, 'vocab_grade_6_fractions': 6, 'vocab_grade_6_geometry': 6,
    'vocab_grade_6_data': 6, 'vocab_grade_6_algebra': 6, 'vocab_grade_6_measurement': 6,
    // PRESET skills, 2026-10-17 (skill-presets.js): the grade of the lesson the preset IS.
    'mult_2by1_column': 4, 'mult_3by1_column': 4, 'mult_2by2_standard': 5,   // 4.NBT.B.5; 5.NBT.B.5 standard algorithm
    'mult_chart_shade': 3, 'mult_chart_pattern': 3, 'mult_chart_headers': 3, // 3.OA.D.9 / 3.OA.A.4
    'mult_multiples_of_ten': 3,                                            // 3.NBT.A.3
    'div_2by1_long': 4, 'div_3by1_long': 4, 'div_4by1_long': 4, 'div_3by2_long': 5, // 4.NBT.B.6; 5.NBT.B.6
    'compare_to_half': 4, 'near_doubles': 1, 'expanded_notation': 4,     // 4.NF.A.2; 1.OA.C.6; 4.NBT.A.2
    // PRESET skills, batch 2 (2026-10-17): the grade of the lesson the preset IS.
    'mult_break_apart': 3, 'area_model_2by1': 4, 'area_model_3by1': 4, 
    // PRESET skills, 2026-11-20 (lane lf-ops sizes): 4.NBT.B.5 (4 x 1, 2 x 2); 5.NBT.B.5 (3 x 2)
    'mult_4by1_column': 4, 'mult_3by2_standard': 5, 'area_model_4by1': 4, 'area_model_2by2': 4, 'area_model_3by2': 5,
    'mult_arrays': 2, 'mult_equal_groups': 3, 'mult_by_ten': 3, 'mult_by_hundred': 4, 'count_by_2s': 2,
    'count_by_3s': 3, 'count_by_4s': 3, 'count_by_5s': 2, 'count_by_6s': 3, 'count_by_7s': 3,
    'count_by_8s': 3, 'count_by_9s': 3, 'count_by_10s': 2, 'count_by_11s': 3, 'count_by_12s': 3,
    'div_sharing_word_problems': 3, 'div_grouping_word_problems': 3, 
    'sub_wp_compare': 1, 'sub_wp_start_unknown': 2, 'add_negative': 6, 'sub_negative': 6,
    'sub_2d_1d': 2,                                                       // 2.NBT.B.5 (2026-10-23 preset, SU-C C3)
    'chart_to_120': 1,                                                    // 1.NBT.A.1 to 120 (2026-11-12 preset, chartwindow card)
    'div_facts_long': 3,                                                  // 3.OA.C.7 facts in the 4.NBT.B.6 bracket (2026-10-31 preset, facts card Q4)
    'multiply_three_numbers': 3, 'mult_three_two_ways': 3, 'mult_three_missing_factor': 3,   // 3.OA.B.5 (2026-11-20, lf-algebra multiply-three card Q4)
    'mult_facts_15': 4, 'div_facts_15': 5,                                // past 3.OA.C.7: 2-digit x 2-digit (4.NBT.B.5), 2-digit divisors (5.NBT.B.6); 2026-11-14 presets, t15
    'mixed_numbers_intro': 3, 'write_mixed_from_parts': 3, 'name_mixed_from_model': 3,                // WRM Y4.B7.S3 (school grade 3; CCSS 4.NF.B.3b), 2026-11-20 lane lf-algebra, mixed-partition card
    'square_and_cube_numbers': 4, 'square_number_arrays': 4, 'cube_number_blocks': 4, 'is_it_square': 4, 'is_it_cube': 4,   // WRM Y5.B3.S6 / S7 (school grade 4; CCSS 6.EE.A.1), 2027-01-01, square-cube card
    'write_as_power': 5,                                                  // 6.EE.A.1 "write" (WRM Y6.B2.S6, school grade 5), 2027-01-01 preset, square-cube card
    'identify_fraction_nl': 3, 'write_fraction_nl': 3, 'compare_fractions_nl': 3, 'equivalent_or_not': 4, 'simplify_with_gcf': 6,
    'unit_frac_div_whole': 5, 'whole_div_unit_frac': 5, 'div_decimal_by_whole': 5, 'div_by_decimal': 6, 'round_to_tenth': 5,
    'round_to_hundredth': 5, 'ratio_part_to_part': 6, 'ratio_simplest_form': 6, 'ratio_equivalent_or_not': 6,
    'area_missing_side': 3, 'perimeter_missing_side': 3, 'volume_missing_edge': 5, 'composite_area_perimeter': 3, 'angles_in_right_angle': 4,
    'angles_on_straight_line': 4, 'angles_around_point': 4, 'coordinates_read_q1': 5, 'coordinates_plot_q1': 5, 'coordinates_read_all': 6,
    'coordinates_plot_all': 6, 'reflect_x_axis': 5, 'reflect_y_axis': 5, 'rotate_half_turn': 5, 'rotate_quarter_turn': 5,
    'rotate_three_quarter_turn': 5, 'translate_right_up': 5, 'translate_left_up': 5, 'translate_right_down': 5, 'translate_left_down': 5,
    'pictograph_how_many_more': 3, 'bar_graph_how_many_more': 3, 'tally_how_many_more': 2, 'box_plot_quartiles': 6, 'solve_x_plus_a': 6,
    'solve_x_minus_a': 6, 'solve_ax_eq_b': 6, 'solve_x_div_a': 6, 'solve_ax_plus_b': 6, 'solve_ax_minus_b': 6,
    'solve_x_div_a_plus_b': 6, 'solve_bracket_div': 6, 'write_equation_story': 6, 'factor_out_gcf': 6, 'function_table_find_rule': 4,
    'function_table_find_inputs': 4, 'square_numbers': 5, 'cube_numbers': 5, 
    // (lesson 7 presets, 3.OA.D.8)
    'two_step_mult_div_first': 3, 'two_step_add_then_mult': 3, 'two_step_add_then_div': 3, 'two_step_letter_equation': 3, 'two_step_estimate_check': 3,
    'reasonable_quotients': 4, 'digit_value_unit_form': 2, 'digit_value_notation': 4, 'count_pv_disks': 2, 'write_numbers_in_words': 2,
    'count_notes': 2, 'count_notes_and_coins': 2, 'convert_feet_to_inches': 4, 'convert_yards_to_feet': 4, 'convert_yards_to_inches': 4,
    'convert_miles_to_feet': 4, 'convert_cm_to_mm': 4, 'convert_m_to_cm': 4, 'convert_m_to_mm': 4, 'convert_km_to_m': 4,
    'clock_hands': 1, 'minutes_by_fives_all': 2, 'order_notes': 1, 'money_amount_in_words': 2, 'sort_prime_composite': 4,
    'list_multiples': 4, 'missing_multiples': 4, 'common_factors': 5, 'common_multiples': 5,
    'common_lists': 5, 'common_factors_write_lists': 5,                   // 6.NS.B.4, 4.OA.B.4 (2027-01-01, common-lists card)
    'compare_to_ten_million': 5,   // Y6.B1.S6 (2026-12-31 preset)
    'ten_times_value': 4, 'one_tenth_value': 4, 'ten_times_story': 4,   // 4.NBT.A.1 (2026-10-30 presets, detailed lesson 6)
    'notice_patterns': 3,
    'growing_shape_patterns': 4,
    'pattern_features': 4,
    'follow_given_rule': 4,
    'vocab_grade_pictures': 'M',
    'vocab_pick3_words': 'M',
};

// Look up grade for a skill, resolving category collisions
export function getSkillGrade(skillValue, categoryId) {
    if (categoryId && SKILL_GRADES[`${categoryId}:${skillValue}`] !== undefined) {
        return SKILL_GRADES[`${categoryId}:${skillValue}`];
    }
    if (SKILL_GRADES[skillValue] !== undefined) {
        return SKILL_GRADES[skillValue];
    }
    if (skillValue && (skillValue.startsWith('mixed_') || skillValue === 'mixed' ||
        skillValue.endsWith('_all') || skillValue === 'all_domains_mixed' || skillValue === 'custom_mixed')) {
        return 'M';
    }
    return null;
}

// ===== PER-GRADE NUMBER RANGE CAPS (worksheet-feedback §8.1) =====
// Maps a skill's grade to the maximum operand magnitude for arithmetic skills.
// Used to clamp state.range so a Grade 3 worksheet can't produce 7-digit problems.
// 'M' (multi-grade) and unknown grades fall through to the user's state.range.
export function maxOperandForGrade(grade) {
    switch (String(grade)) {
        case 'K': return 10;
        case '1': return 20;
        case '2': return 100;
        case '3': return 9999;     // Add/Sub up to 4 digits
        case '4': return 999999;   // Add/Sub up to 6 digits
        case '5': return 999999;   // Multi-digit (or larger if user explicitly set state.range)
        case '6': return 999999;
        case '7': return 999999;
        default: return Infinity;  // Mixed / unknown — defer to state.range
    }
}

// Per-grade multiplication operand caps (worksheet-feedback §8.1).
// Returns { aMax, bMax } where 'a' is the larger operand. Falls back to nulls when
// the grade has no specific rule (caller should use state.range scaling instead).
export function multCapsForGrade(grade) {
    switch (String(grade)) {
        case 'K': return { aMax: 5, bMax: 5 };
        case '1': return { aMax: 10, bMax: 5 };
        case '2': return { aMax: 12, bMax: 12 };  // Intro to mult facts
        case '3': return { aMax: 999, bMax: 9 };  // 1-digit × up to 3-digit
        case '4': return { aMax: 99, bMax: 99 };  // 2-digit × 2-digit
        case '5': return { aMax: 9999, bMax: 999 };
        case '6': return { aMax: 99999, bMax: 999 };
        default: return { aMax: null, bMax: null };
    }
}

// Per-grade division caps. 'dividendMax' = numerator, 'divisorMax' = single-digit cap.
export function divCapsForGrade(grade) {
    switch (String(grade)) {
        case 'K': return { dividendMax: 10, divisorMax: 5 };
        case '1': return { dividendMax: 20, divisorMax: 5 };
        case '2': return { dividendMax: 50, divisorMax: 5 };
        case '3': return { dividendMax: 99, divisorMax: 9 };    // 2-digit ÷ 1-digit
        case '4': return { dividendMax: 9999, divisorMax: 9 };  // 4-digit ÷ 1-digit
        case '5': return { dividendMax: 99999, divisorMax: 99 };
        case '6': return { dividendMax: 999999, divisorMax: 999 };
        default: return { dividendMax: null, divisorMax: null };
    }
}

// Per-grade fraction denominator cap.
export function maxDenominatorForGrade(grade) {
    switch (String(grade)) {
        case 'K':
        case '1':
        case '2': return 4;
        case '3': return 8;
        case '4': return 12;
        case '5': return 100;
        case '6': return 100;
        default: return 100;
    }
}

// HTML colored circle with grade number (for rich rendering contexts)
export function gradeCircleHTML(grade) {
    if (grade === null || grade === undefined) return '';
    const c = GRADE_COLORS[grade];
    if (!c) return '';
    return `<span class="grade-circle" style="background:${c.bg};color:${c.text}" title="${c.label}">${grade}</span>`;
}

// Unicode circled number (for text-only contexts like <option> elements)
export function gradeCircleText(grade) {
    const circled = { 'K':'\u24C0', 1:'\u2460', 2:'\u2461', 3:'\u2462', 4:'\u2463', 5:'\u2464', 6:'\u2465', 7:'\u2466', 'M':'\u24C2' };
    return circled[grade] || '';
}

// TOMBSTONES — a retired skill id that must never move.
//
// When twin skills merge (owner ruling 2026-09-19: the easy / medium / hard twins become one
// skill with a Support level option) the retired id CANNOT be spliced out of SKILLS. Four
// share-code systems index this array by POSITION — the 2-char SKILL_CODES table, the 7-char
// settings code, the MX- mixed codes and the compact-M bitfield — so deleting one entry would
// silently re-point every saved code, favourite and shared link at the wrong skill, and a
// teacher's printed QR code would open a different worksheet.
//
// So the entry stays, in its exact position, carrying `retired: true`. That flag does two
// things and nothing else:
//   - the pickers stop offering it (see sortByGrade / visibleSkills below);
//   - everything that looks a skill UP by id still finds it, with its original label, so a
//     saved quiz, a share code and a print section still read back the name they were made
//     with. What it GENERATES is redirected by js/modules/skill-aliases.js.
//
/** True when this id is a tombstone: still indexed, no longer offered. */
export function isRetiredSkill(categoryId, skillId) {
    const list = Array.isArray(SKILLS[categoryId]) ? SKILLS[categoryId] : null;
    if (!list) return false;
    const hit = list.find(s => s.v === skillId);
    return !!(hit && hit.retired);
}

/**
 * The skills a picker should offer for a category: everything except the tombstones.
 * Positional encoders must NOT use this — they use getPositionalSkills(), which keeps every
 * retired id in place so no index ever moves.
 */
export function visibleSkills(categoryId) {
    const list = Array.isArray(SKILLS[categoryId]) ? SKILLS[categoryId] : [];
    return list.filter(s => !s.retired);
}

// Sort skills array by grade (lowest first), mixed/meta skills at end.
// Tombstoned ids are dropped here because every skill picker in the app sorts through this
// function (the home skill dropdown, the Skills Navigator grid, the Quiz Builder grid, the
// mixed-mode list and the weighted print list), so one filter retires a skill from all of
// them at once without touching the positional order any share code depends on.
export function sortByGrade(skills, categoryId) {
    return [...skills].filter(s => !s.retired).sort((a, b) => {
        const ga = getSkillGrade(a.v, categoryId);
        const gb = getSkillGrade(b.v, categoryId);
        const na = ga === 'M' ? 99 : (ga || 50);
        const nb = gb === 'M' ? 99 : (gb || 50);
        return na - nb;
    });
}

export const DOMAINS = {
    counting_cardinality: {
        id: "counting_cardinality",
        name: "Counting & Cardinality",
        icon: "🔢",
        color: "#26C6DA",
        description: "Counting, comparing, and composing numbers (K-3)",
        categories: [
            { id: "counting", name: "Counting", icon: "🔢", desc: "Count objects and sequences" },
            { id: "comparing", name: "Comparing", icon: "⚖️", desc: "Compare groups and numbers" },
            { id: "composing", name: "Number Sense", icon: "🧩", desc: "Number bonds, making 10, odd/even" },
            { id: "counting_mixed", name: "Mixed Counting", icon: "🎲", desc: "All counting & cardinality skills" },
        ]
    },
    number_operations: {
        id: "number_operations",
        name: "Number & Operations",
        icon: "🔢",
        color: "#4CAF50",
        description: "Master basic operations with whole numbers and integers",
        categories: [
            { id: "addition", name: "Addition", icon: "➕", desc: "Adding whole numbers" },
            { id: "subtraction", name: "Subtraction", icon: "➖", desc: "Subtracting whole numbers" },
            { id: "multiplication", name: "Multiplication", icon: "✖️", desc: "Multiplying whole numbers" },
            { id: "division", name: "Division", icon: "➗", desc: "Dividing whole numbers" },
            { id: "integers", name: "Integers", icon: "🔢", desc: "Positive and negative numbers" },
            { id: "number_ops_mixed", name: "Mixed Operations", icon: "🎲", desc: "All operations combined" },
        ]
    },
    fractions_decimals: {
        id: "fractions_decimals",
        name: "Fractions, Decimals & Percents",
        icon: "🥧",
        color: "#2196F3",
        description: "Work with fractions, decimals, and conversions",
        categories: [
            { id: "fractions", name: "Fractions", icon: "½", desc: "Understanding and operations with fractions" },
            { id: "fraction_operations", name: "Fraction Operations", icon: "➕½", desc: "Add, subtract, multiply, divide fractions" },
            { id: "decimals", name: "Decimals", icon: "🔢", desc: "Decimal operations and comparisons" },
            { id: "conversions", name: "Conversions", icon: "🔀", desc: "Convert between fractions, decimals, and percents" },
            { id: "frac_dec_mixed", name: "Mixed FDP", icon: "🎲", desc: "All fractions, decimals & conversions" },
        ]
    },
    geometry_measurement: {
        id: "geometry_measurement",
        name: "Geometry & Measurement",
        icon: "📐",
        color: "#9C27B0",
        description: "Shapes, angles, area, perimeter, and measurement units",
        categories: [
            { id: "shapes_early", name: "Early Shapes (K-2)", icon: "🔺", desc: "Identify, compare, and compose shapes" },
            { id: "area_perimeter", name: "Area & Perimeter", icon: "⬜", desc: "Calculate area and perimeter" },
            { id: "angles_lines", name: "Angles & Lines", icon: "📐", desc: "Angles, symmetry, and line types" },
            { id: "shapes_classify", name: "Shapes", icon: "🔷", desc: "Classify triangles and quadrilaterals" },
            { id: "coordinates", name: "Coordinates", icon: "📍", desc: "Coordinate plane and graphing" },
            { id: "measurement", name: "Measurement", icon: "📏", desc: "Time, money, temperature, capacity" },
            { id: "geo_mixed", name: "Mixed Geometry", icon: "🎲", desc: "All geometry and measurement" },
        ]
    },
    data_statistics: {
        id: "data_statistics",
        name: "Data & Statistics",
        icon: "📊",
        color: "#FF9800",
        description: "Graphs, data interpretation, and probability",
        categories: [
            { id: "graphs", name: "Graphs", icon: "📈", desc: "Bar graphs, pictographs, line plots, pie charts" },
            { id: "data_analysis", name: "Data Analysis", icon: "📊", desc: "Mean, median, mode, range" },
            { id: "probability", name: "Probability", icon: "🎲", desc: "Basic probability concepts" },
            { id: "data_mixed", name: "Mixed Data", icon: "🎲", desc: "All data and statistics skills" },
        ]
    },
    algebraic_thinking: {
        id: "algebraic_thinking",
        name: "Algebraic Thinking",
        icon: "🔤",
        color: "#E91E63",
        description: "Patterns, expressions, equations, and number sense",
        categories: [
            { id: "patterns", name: "Patterns & Sequences", icon: "🔢", desc: "Number patterns and functions" },
            { id: "algebra", name: "Expressions & Equations", icon: "🔤", desc: "Variables and solving equations" },
            { id: "order_of_operations", name: "Order of Operations", icon: "🧮", desc: "PEMDAS rules" },
            { id: "placevalue", name: "Place Value", icon: "📊", desc: "Digit values and expanded form" },
            { id: "number_sense", name: "Number Sense", icon: "🎯", desc: "Rounding and estimation" },
            { id: "number_theory", name: "Number Theory", icon: "🔬", desc: "Factors, multiples, primes" },
            { id: "algebra_mixed", name: "Mixed Algebraic", icon: "🎲", desc: "All algebraic thinking skills" },
        ]
    },
    vocabulary: {
        id: "vocabulary",
        name: "Math Vocabulary",
        icon: "📖",
        color: "#7E57C2",
        description: "Match math vocabulary words to definitions and visual models",
        categories: [
            { id: "vocabulary", name: "Math Vocabulary", icon: "📖", desc: "Word/definition matching by grade level" },
        ]
    }
};

export function getDomainByCategory(categoryId) {
    for (const [domainId, domain] of Object.entries(DOMAINS)) {
        if (domain.categories.some(cat => cat.id === categoryId)) {
            return domainId;
        }
    }
    return null;
}

// Helper to get category info
export function getCategoryInfo(categoryId) {
    for (const domain of Object.values(DOMAINS)) {
        const cat = domain.categories.find(c => c.id === categoryId);
        if (cat) return cat;
    }
    return null;
}

export const SKILLS = {
    // ========== DOMAIN 0: COUNTING & CARDINALITY (K-3) ==========
    counting: [
        { v: "count_objects", l: "Count Objects (1-20) (Visual)" },
        { v: "count_sequence", l: "Next/Before/After Number (Visual)" },
        { v: "number_seq_fill", l: "Number Sequence: Fill Missing (Grid)" },
        { v: "mixed_counting", l: "Mixed Counting" },
    ],
    comparing: [
        { v: "compare_groups", l: "More/Fewer/Same Groups (Visual)" },
        { v: "compare_objects", l: "Compare Attributes (Visual)" },
        { v: "classify_count", l: "Sort & Count by Category (Visual)" },
        { v: "mixed_comparing", l: "Mixed Comparing" },
    ],
    composing: [
        { v: "number_bonds", l: "Number Bonds within 10 (Visual)" },
        { v: "make_ten", l: "Make 10 (Visual)" },
        { v: "teen_compose", l: "Teen Numbers: 10 + Ones (Visual)" },
        { v: "tens_foundation_visual", l: "How Many Tens? (Visual)" },
        { v: "hundreds_chart_fill", l: "Hundreds Chart - Find the Missing Number (Visual)" },
        { v: "ten_frame_build", l: "Build a Number on a Ten Frame" },
        { v: "ten_frame_build_teen", l: "Build a Teen Number on Two Ten Frames" },
        { v: "base10_build", l: "Build a Number with Base-10 Blocks" },
        { v: "base10_regroup", l: "Regroup with Base-10 Blocks" },
        { v: "base10_build_hundreds", l: "Build 3-Digit Numbers with Flats" },
        { v: "odd_even", l: "Odd or Even? (Visual)" },
        // Label, not id: renaming a label moves nothing, so no share code is affected.
        // "Click" is a screen word and this label reaches paper (BD-12, and the owner's ruling
        // that Check replaces Tick everywhere a pupil reads). The page now names the pencil action.
        { v: "select_even_odd", l: "Circle the Even or Odd Numbers (MAP)" },
        { v: "number_word_form", l: "Number Word Form" },
        { v: "fraction_number_line", l: "Fractions on Number Line (Visual)" },
        { v: "whole_as_fraction", l: "Whole Numbers as Fractions (Visual)" },
        { v: "compose_whole", l: "Compose 1 Whole from Unit Fractions" },
        { v: "mixed_composing", l: "Mixed Number Sense" },
        // APPENDED (owner, 2026-09-25): never splice above it — share codes index by position.
        { v: "number_chart_fill", l: "Number Chart - Find the Missing Number (to 1,000 and beyond)" },
        // APPENDED 2026-10-17 — PRESET skills, batch 2 (skill-presets.js; owner: every "ask owner" row is a preset).
        { v: "write_numbers_in_words", l: "Write Numbers in Words", presetOf: "number_word_form" },
        // APPENDED 2026-11-12 — preset (chartwindow card §9.1): hundreds_chart_fill at band 120.
        { v: "chart_to_120", l: "Count to 120 on the Chart", presetOf: "hundreds_chart_fill" },
    ],
    counting_mixed: [
        { v: "counting_all", l: "All Counting & Cardinality" },
    ],

    // ========== DOMAIN 1: NUMBER & OPERATIONS ==========
    addition: [
        { v: "add_facts", l: "Addition Facts (within 20)" },
        { v: "add_sub_10s", l: "Add & Subtract by 10s" },
        { v: "add_sub_100s", l: "Add & Subtract by 100s" },
        { v: "add", l: "Basic Addition" },
        { v: "add_word_problems", l: "Addition Word Problems", desc: "Some stories (\u201cHow many more are needed?\u201d, \u201cHow many were there at first?\u201d) are solved by subtracting." },
        { v: "add_word_problems_plain", l: "Addition Word Problems (No Pictures)", desc: "Some stories (\u201cHow many more are needed?\u201d, \u201cHow many were there at first?\u201d) are solved by subtracting." },
        { v: "add_sub_fact_family", l: "Addition Fact Families" },
        // Merged 2026-09-20 (owner ruling 5): one skill, Support level chooses how many
        // numbers of the family are blank. The two tombstones keep their positions and their
        // original labels; skill-aliases.js redirects what they generate.
        { v: "number_families_add", l: "Number Families (Add & Subtract)" },
        { v: "number_families_add_med", l: "Number Families - Medium", retired: true },
        { v: "number_families_add_hard", l: "Number Families - Hard", retired: true },
        { v: "add_three", l: "Add Three Numbers (≤20)" },
        { v: "comparison_word", l: "How Many More/Fewer? (Visual)" },
        { v: "equal_sign", l: "True/False Equations (Visual)" },
        { v: "add_5_pictures", l: "Add Within 5 with Pictures (Visual)" },
        // -- Explicit addition by range & regrouping --
        { v: "add_10_no_regroup", l: "Add within 10 (No Regrouping)" },
        // Re-aimed 2026-09-20 (owner ruling 2): "within 10, with regrouping" is an empty set —
        // two single-digit addends bounded by a sum of 10 can never regroup. The id, its
        // position and its share code stay; what it teaches is bridging ten. The label names
        // the bounded quantity, because "within N" bounds the ANSWER (ruling 1).
        { v: "add_10_regroup", l: "Add — Bridging Ten (sums 11–18)" },
        { v: "add_10_mixed", l: "Add within 10" },
        { v: "add_20_no_regroup", l: "Add within 20 (No Regrouping)" },
        { v: "add_20_regroup", l: "Add within 20 (With Regrouping)" },
        { v: "add_20_mixed", l: "Add within 20" },
        { v: "add_50_no_regroup", l: "Add within 50 (No Regrouping)" },
        { v: "add_50_regroup", l: "Add within 50 (With Regrouping)" },
        { v: "add_50_mixed", l: "Add within 50" },
        { v: "add_100_no_regroup", l: "Add within 100 (No Regrouping)" },
        { v: "add_100_regroup", l: "Add within 100 (With Regrouping)" },
        { v: "add_100_mixed", l: "Add within 100" },
        { v: "add_1k_no_regroup", l: "Add within 1,000 (No Regrouping)" },
        { v: "add_1k_regroup", l: "Add within 1,000 (With Regrouping)" },
        { v: "add_1k_mixed", l: "Add within 1,000" },
        { v: "add_10k_no_regroup", l: "Add within 10,000 (No Regrouping)" },
        { v: "add_10k_regroup", l: "Add within 10,000 (With Regrouping)" },
        { v: "add_10k_mixed", l: "Add within 10,000" },
        { v: "add_100k_no_regroup", l: "Add within 100,000 (No Regrouping)" },
        { v: "add_100k_regroup", l: "Add within 100,000 (With Regrouping)" },
        { v: "add_100k_mixed", l: "Add within 100,000" },
        { v: "add_1m_no_regroup", l: "Add within 1,000,000 (No Regrouping)" },
        { v: "add_1m_regroup", l: "Add within 1,000,000 (With Regrouping)" },
        { v: "add_1m_mixed", l: "Add within 1,000,000" },
        // -- Addition word problems by range --
        { v: "add_wp_10", l: "Addition Word Problems (within 10)" },
        { v: "add_wp_10_plain", l: "Addition Word Problems (within 10, No Pictures)" },
        { v: "add_wp_20", l: "Addition Word Problems (within 20)" },
        { v: "add_wp_20_plain", l: "Addition Word Problems (within 20, No Pictures)" },
        { v: "add_wp_50", l: "Addition Word Problems (within 50)" },
        { v: "add_wp_50_plain", l: "Addition Word Problems (within 50, No Pictures)" },
        { v: "add_wp_100", l: "Addition Word Problems (within 100)" },
        { v: "add_wp_100_plain", l: "Addition Word Problems (within 100, No Pictures)" },
        { v: "add_wp_1k", l: "Addition Word Problems (within 1,000)" },
        { v: "add_wp_1k_plain", l: "Addition Word Problems (within 1,000, No Pictures)" },
        { v: "add_wp_10k", l: "Addition Word Problems (within 10,000)" },
        { v: "add_wp_10k_plain", l: "Addition Word Problems (within 10,000, No Pictures)" },
        { v: "add_wp_100k", l: "Addition Word Problems (within 100,000)" },
        { v: "add_wp_100k_plain", l: "Addition Word Problems (within 100,000, No Pictures)" },
        { v: "add_wp_1m", l: "Addition Word Problems (within 1,000,000)" },
        { v: "add_wp_1m_plain", l: "Addition Word Problems (within 1,000,000, No Pictures)" },
        { v: "nl_add", l: "Addition Number Line (Visual)" },
        { v: "number_line_add", l: "Number Line Addition (B&W)" },
        { v: "cloze_addition", l: "Pick the Missing Addends" },
        { v: "mixed_addition", l: "Mixed Addition" },
        // APPENDED 2026-09-20 (owner ruling R1). A ladder step of
        // design/research/operations-facts-v2.md gets its own id ONLY when it teaches a
        // procedure no existing skill contains; a step that is the same procedure at a
        // different setting is option values instead. Appended at the END, so every existing
        // positional index, 2-char code, settings code, MX- code and bitfield slot is untouched.
        // No generator yet — the next wave writes those against these ids.
        { v: "add_column_multi", l: "Add Three or Four Numbers in Columns" },   // CM-3 … CM-8: the regroup box must hold a 2-digit carry
        { v: "add_missing_digit", l: "Find the Missing Digit (Addition)" },      // AC-19: a dashed digit box inside a finished column
        { v: "fact_family_sort", l: "Is It a Fact Family? (+/−)" },              // FF-6: needs NON-examples, which a fact-family skill must never emit
    ],
    subtraction: [
        { v: "sub_facts", l: "Subtraction Facts (within 20)" },
        { v: "subtract", l: "Basic Subtraction" },
        { v: "sub_word_problems", l: "Subtraction Word Problems" },
        { v: "sub_word_problems_plain", l: "Subtraction Word Problems (No Pictures)" },
        { v: "missing_add_sub", l: "Missing Numbers (+/−)" },
        { v: "sub_5_pictures", l: "Subtract Within 5 with Pictures (Visual)" },
        { v: "unknown_start_wp", l: "Unknown Start Word Problems (Visual)" },
        // -- Explicit subtraction by range & regrouping --
        { v: "sub_10_no_regroup", l: "Subtract within 10 (No Regrouping)" },
        // Re-aimed 2026-09-20 (owner ruling 2) — the subtraction twin of add_10_regroup.
        { v: "sub_10_regroup", l: "Subtract — Bridging Ten (minuends 11–18)" },
        { v: "sub_10_mixed", l: "Subtract within 10" },
        { v: "sub_20_no_regroup", l: "Subtract within 20 (No Regrouping)" },
        { v: "sub_20_regroup", l: "Subtract within 20 (With Regrouping)" },
        { v: "sub_20_mixed", l: "Subtract within 20" },
        { v: "sub_50_no_regroup", l: "Subtract within 50 (No Regrouping)" },
        { v: "sub_50_regroup", l: "Subtract within 50 (With Regrouping)" },
        { v: "sub_50_mixed", l: "Subtract within 50" },
        { v: "sub_100_no_regroup", l: "Subtract within 100 (No Regrouping)" },
        { v: "sub_100_regroup", l: "Subtract within 100 (With Regrouping)" },
        { v: "sub_100_mixed", l: "Subtract within 100" },
        { v: "sub_1k_no_regroup", l: "Subtract within 1,000 (No Regrouping)" },
        { v: "sub_1k_regroup", l: "Subtract within 1,000 (With Regrouping)" },
        { v: "sub_1k_mixed", l: "Subtract within 1,000" },
        { v: "sub_10k_no_regroup", l: "Subtract within 10,000 (No Regrouping)" },
        { v: "sub_10k_regroup", l: "Subtract within 10,000 (With Regrouping)" },
        { v: "sub_10k_mixed", l: "Subtract within 10,000" },
        { v: "sub_100k_no_regroup", l: "Subtract within 100,000 (No Regrouping)" },
        { v: "sub_100k_regroup", l: "Subtract within 100,000 (With Regrouping)" },
        { v: "sub_100k_mixed", l: "Subtract within 100,000" },
        { v: "sub_1m_no_regroup", l: "Subtract within 1,000,000 (No Regrouping)" },
        { v: "sub_1m_regroup", l: "Subtract within 1,000,000 (With Regrouping)" },
        { v: "sub_1m_mixed", l: "Subtract within 1,000,000" },
        // -- Subtraction word problems by range --
        { v: "sub_wp_10", l: "Subtraction Word Problems (within 10)" },
        { v: "sub_wp_10_plain", l: "Subtraction Word Problems (within 10, No Pictures)" },
        { v: "sub_wp_20", l: "Subtraction Word Problems (within 20)" },
        { v: "sub_wp_20_plain", l: "Subtraction Word Problems (within 20, No Pictures)" },
        { v: "sub_wp_50", l: "Subtraction Word Problems (within 50)" },
        { v: "sub_wp_50_plain", l: "Subtraction Word Problems (within 50, No Pictures)" },
        { v: "sub_wp_100", l: "Subtraction Word Problems (within 100)" },
        { v: "sub_wp_100_plain", l: "Subtraction Word Problems (within 100, No Pictures)" },
        { v: "sub_wp_1k", l: "Subtraction Word Problems (within 1,000)" },
        { v: "sub_wp_1k_plain", l: "Subtraction Word Problems (within 1,000, No Pictures)" },
        { v: "sub_wp_10k", l: "Subtraction Word Problems (within 10,000)" },
        { v: "sub_wp_10k_plain", l: "Subtraction Word Problems (within 10,000, No Pictures)" },
        { v: "sub_wp_100k", l: "Subtraction Word Problems (within 100,000)" },
        { v: "sub_wp_100k_plain", l: "Subtraction Word Problems (within 100,000, No Pictures)" },
        { v: "sub_wp_1m", l: "Subtraction Word Problems (within 1,000,000)" },
        { v: "sub_wp_1m_plain", l: "Subtraction Word Problems (within 1,000,000, No Pictures)" },
        { v: "nl_sub", l: "Subtraction Number Line (Visual)" },
        { v: "number_line_sub", l: "Number Line Subtraction (B&W)" },
        { v: "mixed_add_sub", l: "Mixed Addition & Subtraction" },
        { v: "mixed_subtraction", l: "Mixed Subtraction" },
        // APPENDED 2026-09-20 (owner ruling R1) — see the addition family for the full note.
        { v: "sub_across_zeros", l: "Subtract Across Zeros" },                       // SZ-2 … SZ-6: the WIDE regroup box spanning a run of zeros; the rungs are its `zeros` option
        { v: "sub_missing_digit", l: "Find the Missing Digit (Subtraction)" },        // SC-19
        { v: "sub_check_by_adding", l: "Check a Subtraction by Adding" },             // SC-20: the check is ADDITION on deliberately-wrong work
        // APPENDED 2026-10-17 — PRESET skills, batch 2 (skill-presets.js; owner: every "ask owner" row is a preset).
        { v: "sub_wp_compare", l: "Subtraction Word Problems: How Many More?", presetOf: "sub_word_problems" },
        { v: "sub_wp_start_unknown", l: "Subtraction Word Problems: Find the Start", presetOf: "sub_word_problems" },
        // APPENDED 2026-10-23 — PRESET (SU-C pilot, catalogue C3): 2-digit − 1-digit, no regrouping.
        { v: "sub_2d_1d", l: "Subtract a 1-Digit Number from a 2-Digit Number (No Regrouping)", presetOf: "sub_100_no_regroup" },
    ],
    multiplication: [
        { v: "mult_facts", l: "Multiplication Facts (1-12)" },
        { v: "multiply", l: "Basic Multiplication" },
        { v: "arrays_groups", l: "Arrays & Equal Groups (Visual)" },
        { v: "dot_array_mult", l: "Dot Array Multiplication (B&W)" },
        { v: "mult_properties", l: "Multiplication Properties (Visual)" },
        { v: "mult_word_problems", l: "Multiplication Word Problems" },
        { v: "mult_word_problems_plain", l: "Multiplication Word Problems (No Pictures)" },
        { v: "mult_comparison", l: "Times as Many Word Problems (Visual)" },
        { v: "mult_comparison_plain", l: "Times as Many (No Pictures)" },
        { v: "area_model_mult", l: "Area Model Multiplication" },
        { v: "area_model_mult_hard", l: "Area Model (2×2 and 2×3)" },
        { v: "mult_div_fact_family", l: "Multiplication Fact Families" },
        // Merged 2026-09-20 (owner ruling 5) — see the addition family for the full note.
        { v: "number_families_mult", l: "Number Families (Multiply & Divide)" },
        { v: "number_families_mult_med", l: "Number Families - Medium", retired: true },
        { v: "number_families_mult_hard", l: "Number Families - Hard", retired: true },
        { v: "mult_chart", l: "Multiplication Chart (Visual)" },
        // Merged 2026-09-20: the three tiers differed only in how many cells were blank
        // (2 / 6 / 22), which is Support level. The surviving id keeps its 2-char code.
        { v: "mult_chart_easy", l: "Multiplication Chart - Fill the Missing Cells" },
        { v: "mult_chart_medium", l: "Multiplication Chart - Medium (6 missing)", retired: true },
        { v: "mult_chart_hard", l: "Multiplication Chart - Hard (22 missing)", retired: true },
        { v: "nl_mult", l: "Multiplication Number Line (Visual)" },
        { v: "mixed_multiplication", l: "Mixed Multiplication" },
        // APPENDED 2026-09-20 (owner ruling R1) — see the addition family for the full note.
        { v: "repeated_add_to_mult", l: "Write Repeated Addition as Multiplication (Visual)" }, // MF-3: an ADDITION expression inside the cell
        { v: "equal_or_unequal_groups", l: "Equal Groups or Not? (Visual)" },        // MF-4 / XD-3: needs UNEQUAL groups, which arrays_groups must never emit
        { v: "mult_zeros", l: "Multiply by 10, 100 and Multiples of Ten" },          // MB-1, MB-2: factors outside every fact skill's factRange
        { v: "mult_placeholder_zero", l: "Write the Placeholder Zero" },             // MB-9: the placeholder-zero box (M-M6, the biggest 2×2 error)
        { v: "mult_missing_digit", l: "Find the Missing Digit (Multiplication)" },   // MB-12
        // APPENDED 2026-09-25 (owner): one count-by row per table, to 12x (3.OA.7 prep).
        { v: "count_by_tables", l: "Skip counting: count by 1–12" },
        // APPENDED 2026-10-17 — PRESET skills (skill-presets.js): a host skill with set option values.
        { v: "mult_2by1_column", l: "Multiply 2-Digit by 1-Digit Numbers (Column)", presetOf: "multiply" },
        { v: "mult_3by1_column", l: "Multiply 3-Digit by 1-Digit Numbers (Column)", presetOf: "multiply" },
        { v: "mult_2by2_standard", l: "Multiply 2-Digit by 2-Digit Numbers (Standard Algorithm)", presetOf: "multiply" },
        { v: "mult_chart_shade", l: "Multiplication Chart: Shade the Multiples", presetOf: "mult_chart" },
        { v: "mult_chart_pattern", l: "Multiplication Chart: Find the Pattern in a Row", presetOf: "mult_chart" },
        { v: "mult_chart_headers", l: "Multiplication Chart: Find the Missing Factors", presetOf: "mult_chart" },
        { v: "mult_multiples_of_ten", l: "Multiply by Multiples of Ten (6 × 40)", presetOf: "mult_zeros" },
        // APPENDED 2026-10-17 — PRESET skills, batch 2 (skill-presets.js; owner: every "ask owner" row is a preset).
        { v: "mult_break_apart", l: "Break Apart a Fact (Distributive Property)", presetOf: "mult_properties" },
        { v: "area_model_2by1", l: "Area Model: Multiply 2-Digit by 1-Digit", presetOf: "area_model_mult" },
        { v: "area_model_3by1", l: "Area Model: Multiply 3-Digit by 1-Digit", presetOf: "area_model_mult" },
        { v: "mult_arrays", l: "Arrays: Rows of Dots", presetOf: "arrays_groups" },
        { v: "mult_equal_groups", l: "Equal Groups: Rings of Dots", presetOf: "arrays_groups" },
        { v: "mult_by_ten", l: "Multiply by 10", presetOf: "mult_zeros" },
        { v: "mult_by_hundred", l: "Multiply by 100", presetOf: "mult_zeros" },
        { v: "count_by_2s", l: "Count by 2s", presetOf: "count_by_tables" },
        { v: "count_by_3s", l: "Count by 3s", presetOf: "count_by_tables" },
        { v: "count_by_4s", l: "Count by 4s", presetOf: "count_by_tables" },
        { v: "count_by_5s", l: "Count by 5s", presetOf: "count_by_tables" },
        { v: "count_by_6s", l: "Count by 6s", presetOf: "count_by_tables" },
        { v: "count_by_7s", l: "Count by 7s", presetOf: "count_by_tables" },
        { v: "count_by_8s", l: "Count by 8s", presetOf: "count_by_tables" },
        { v: "count_by_9s", l: "Count by 9s", presetOf: "count_by_tables" },
        { v: "count_by_10s", l: "Count by 10s", presetOf: "count_by_tables" },
        { v: "count_by_11s", l: "Count by 11s", presetOf: "count_by_tables" },
        { v: "count_by_12s", l: "Count by 12s", presetOf: "count_by_tables" },
        // APPENDED 2026-11-14 — PRESET (owner, lane lf-ops t15): the times tables on to 15 x 15 (mult_facts, Tables to 15 x 15).
        { v: "mult_facts_15", l: "Multiplication Facts to 15 × 15", presetOf: "mult_facts" },
        // APPENDED 2026-11-20 (lane lf-ops sizes, card mult-sizes) — PRESET skills: the missing size pairs.
        { v: "mult_4by1_column", l: "Multiply 4-Digit by 1-Digit Numbers (Column)", presetOf: "multiply" },
        { v: "mult_3by2_standard", l: "Multiply 3-Digit by 2-Digit Numbers (Standard Algorithm)", presetOf: "multiply" },
        { v: "area_model_4by1", l: "Area Model: Multiply 4-Digit by 1-Digit", presetOf: "area_model_mult" },
        { v: "area_model_2by2", l: "Area Model: Multiply 2-Digit by 2-Digit", presetOf: "area_model_mult_hard" },
        { v: "area_model_3by2", l: "Area Model: Multiply 3-Digit by 2-Digit", presetOf: "area_model_mult_hard" },
        // APPENDED 2026-11-20 — lane lf-algebra (multiply-three card, signed): three factors, the easy pair first (3.OA.B.5),
        // and its two PRESETS (card Q5): both groupings (mtForm both) and a missing factor (mtForm missing).
        { v: "multiply_three_numbers", l: "Multiply Three Numbers" },
        { v: "mult_three_two_ways", l: "Multiply Three Numbers Two Ways (Associative Property)", presetOf: "multiply_three_numbers" },
        { v: "mult_three_missing_factor", l: "Missing Factor with Three Numbers", presetOf: "multiply_three_numbers" },
    ],
    division: [
        { v: "div_facts", l: "Division Facts (÷1 to ÷12)" },
        { v: "divide", l: "Basic Division" },
        { v: "div_remainders", l: "Division with Remainders (Visual)" },
        { v: "div_word_problems", l: "Division Word Problems" },
        { v: "div_word_problems_plain", l: "Division Word Problems (No Pictures)" },
        { v: "remainder_interpret", l: "Interpret the Remainder (Word Problems)" },
        { v: "remainder_contexts", l: "Remainder Contexts (Buses, Boxes, Cookies, Money, Cars)" },
        { v: "box_division_easy", l: "Box Method Division (2÷1 digit)", grade: 3 },
        { v: "box_division_hard", l: "Box Method Division (3÷1 digit)", grade: 4 },
        { v: "area_model_div_2by1", l: "Area Model Division (2÷1 digit)" },
        { v: "area_model_div_3by1", l: "Area Model Division (3÷1 digit)" },
        { v: "long_div_2digit", l: "Divide by 2-Digit Numbers (Visual)" },
        { v: "missing_mult_div", l: "Missing Factors (×/÷)" },
        { v: "nl_div", l: "Division Number Line (Visual)" },
        { v: "mixed_mult_div", l: "Mixed Multiplication & Division" },
        { v: "mixed_division", l: "Mixed Division" },
        // APPENDED 2026-09-20 (owner ruling R1) — see the addition family for the full note.
        // "Equal Groups" alone reads as a MULTIPLICATION promise (ws-content-audit scores the
        // name, and "groups" declares ×), but the item is quotitive division: ring groups of d
        // inside a total and count the groups. The label says "Divide" so the name promises
        // what the cell deals.
        { v: "share_into_groups", l: "Make Equal Groups to Divide (Visual)" },       // DF-1: the cell holds NO division equation at all
        { v: "div_equation_parts", l: "Parts of a Division Equation (Visual)" },     // DF-2 (read) and DF-3 (write, responseScope notation)
        { v: "div_zero_in_quotient", l: "Zero in the Quotient" },                    // DL-6: write a quotient digit where the divisor does not go (M-D2)
        { v: "remainder_too_big", l: "Is the Remainder Finished?" },                 // DF-27: judges deliberately-wrong remainders
        { v: "div_check_by_multiplying", l: "Check a Division by Multiplying" },     // DL-8: the check is × and + on deliberately-wrong work
        { v: "div_fix_estimate", l: "Fix the Estimate (Long Division)" },            // DL-13, DL-14: a crossed-out attempt plus a second attempt
        // APPENDED 2026-10-17 — PRESET skills (skill-presets.js): divide with its size set.
        { v: "div_2by1_long", l: "Divide 2-Digit by 1-Digit Numbers (Long Division)", presetOf: "divide" },
        { v: "div_3by1_long", l: "Divide 3-Digit by 1-Digit Numbers (Long Division)", presetOf: "divide" },
        { v: "div_4by1_long", l: "Divide 4-Digit by 1-Digit Numbers (Long Division)", presetOf: "divide" },
        { v: "div_3by2_long", l: "Divide 3-Digit by 2-Digit Numbers (Long Division)", presetOf: "divide" },
        // APPENDED 2026-10-17 — PRESET skills, batch 2 (skill-presets.js; owner: every "ask owner" row is a preset).
        { v: "div_sharing_word_problems", l: "Division Word Problems: Sharing", presetOf: "div_word_problems" },
        { v: "div_grouping_word_problems", l: "Division Word Problems: Grouping", presetOf: "div_word_problems" },
        // APPENDED 2026-10-31 — PRESET (owner, facts card Q4): division facts in the long-division bracket.
        { v: "div_facts_long", l: "Divide: Long-Division Form", presetOf: "div_facts" },
        // APPENDED 2026-11-14 — PRESET (owner, lane lf-ops t15): division facts on to 15 x 15 (div_facts, Tables to 15 x 15).
        { v: "div_facts_15", l: "Division Facts to 15 × 15 (÷1 to ÷15)", presetOf: "div_facts" },
    ],
    integers: [
        { v: "number_line_int", l: "Number Lines with Negatives" },
        { v: "compare_int", l: "Comparing Integers" },
        { v: "add_int", l: "Adding Integers" },
        { v: "sub_int", l: "Subtracting Integers" },
        { v: "order_negatives", l: "Order Integers: Least to Greatest" },
        { v: "integer_nl_drag", l: "Place Integers on a Number Line" },
        { v: "mixed_integers", l: "Mixed Integers" },
        // Grade 6 — The Number System (6.NS)
        { v: "abs_value", l: "Absolute Value" },
        { v: "opposite_numbers", l: "Opposites of Integers" },
        { v: "ordering_rationals", l: "Order Rationals on a Number Line" },
        // APPENDED 2026-10-17 — PRESET skills, batch 2 (skill-presets.js; owner: every "ask owner" row is a preset).
        { v: "add_negative", l: "Add a Negative Number", presetOf: "add_int" },
        { v: "sub_negative", l: "Subtract a Negative Number", presetOf: "sub_int" },
    ],
    number_ops_mixed: [
        { v: "mixed", l: "All Four Operations (+ − × ÷)" },
        { v: "word_problems_mixed", l: "Mixed Word Problems (+−×÷) (Visual)" },
        { v: "word_problems_mixed_plain", l: "Mixed Word Problems (+−×÷) (No Pictures)" },
        // Merged 2026-09-20 (owner ruling 5) — see the addition family for the full note.
        { v: "number_families_mixed", l: "Number Families (All Four Operations)" },
        { v: "number_families_mixed_med", l: "Number Families (All 4 Ops) - Medium", retired: true },
        { v: "number_families_mixed_hard", l: "Number Families (All 4 Ops) - Hard", retired: true },
        { v: "operations_all", l: "All Operations Skills" },
        // APPENDED 2026-09-20 (owner ruling R1) — see the addition family for the full note.
        // These two live here, not in a single operation's category, because each one's item
        // spans two or four operations by design; P-28 lets a skill do that only when it
        // declares itself mixed, which this category is.
        { v: "which_sign", l: "Which Sign Makes It True? (+ − × ÷)" },                // XD-7: the ONLY legal home for a missing-operator item (§2.3)
        { v: "missing_factor_or_addend", l: "Missing Addend or Missing Factor?" },     // XD-4
    ],
    
    // ========== DOMAIN 2: FRACTIONS, DECIMALS & PERCENTS ==========
    fractions: [
        { v: "identify", l: "Identify Fractions (Visual)" },
        { v: "write_fraction", l: "Write the Fraction Shown" },
        { v: "shade_fraction", l: "Shade the Fraction" },
        { v: "equiv_frac_visual", l: "Equivalent Fractions (Visual)" },
        { v: "equiv_frac_nv", l: "Equivalent Fractions (No Visuals)" },
        { v: "select_equiv_frac", l: "Circle the Equivalent Fractions (MAP)" },
        { v: "equivalent", l: "Equivalent Fractions" },
        { v: "fraction_of_set", l: "Fraction of a Set (Visual)" },
        { v: "fraction_of_set_hard", l: "Fraction of a Set - Hard (Visual)" },
        { v: "compare", l: "Compare Fractions (>, <, =)" },
        { v: "simplify", l: "Simplify Fractions" },
        { v: "improper_mixed", l: "Improper ↔ Mixed Numbers" },
        { v: "mixed_improper_visual", l: "Mixed ↔ Improper (Visual Pizza)" },
        { v: "mixed_fractions", l: "Mixed Fractions" },
        { v: "compose_target_frac", l: "Compose a Target Fraction" },
        { v: "identify_nv", l: "Identify Fractions (No Visuals)" },
        { v: "fraction_of_set_nv", l: "Fraction of a Set (No Visuals)" },
        { v: "fraction_of_set_hard_nv", l: "Fraction of a Set - Hard (No Visuals)" },
        { v: "order_fractions", l: "Order Fractions" },
        { v: "order_frac_numline", l: "Fractions on Number Line" },
        { v: "benchmark_fractions", l: "Benchmark Fractions (0, ¼, ½, ¾, 1)" },
        { v: "compare_frac_lcd", l: "Compare Fractions (LCD)" },
        { v: "graph_fractions", l: "Place Fractions on Number Line" },
        { v: "round_fractions", l: "Round Mixed Numbers" },
        { v: "fraction_bar_ops", l: "Fraction Bar Operations (Visual)" },
        { v: "fraction_nl_drag", l: "Place Fractions on a Number Line" },
        { v: "mixed_nl_drag", l: "Place Mixed Numbers on a Number Line" },
        // APPENDED 2026-10-17 — PRESET skill (skill-presets.js): compare with its benchmark form set.
        { v: "compare_to_half", l: "Compare Fractions to One Half", presetOf: "compare" },
        // APPENDED 2026-10-17 — PRESET skills, batch 2 (skill-presets.js; owner: every "ask owner" row is a preset).
        { v: "identify_fraction_nl", l: "Identify Fractions on a Number Line", presetOf: "identify" },
        { v: "write_fraction_nl", l: "Write the Fraction Shown on a Number Line", presetOf: "write_fraction" },
        { v: "compare_fractions_nl", l: "Compare Fractions on a Number Line", presetOf: "compare" },
        { v: "equivalent_or_not", l: "Equivalent Fractions: Yes or No?", presetOf: "equivalent" },
        { v: "simplify_with_gcf", l: "Simplify Fractions Using the Greatest Common Factor", presetOf: "simplify" },
        // APPENDED 2026-11-20 — NEW skill (lane lf-algebra, card design/cards/mixed-partition): WRM Y4.B7.S3, a mixed number
        // split into wholes and a fraction in a part-whole diagram; and its PRESET (mnTask compose, card Q7).
        { v: "mixed_numbers_intro", l: "Partition a Mixed Number" },
        { v: "write_mixed_from_parts", l: "Write a Mixed Number from Wholes and a Fraction", presetOf: "mixed_numbers_intro" },
        // APPENDED 2026-11-20 — PRESET (lead ruling A18): read the bar model, write the mixed number and split it (mnTask name).
        { v: "name_mixed_from_model", l: "Name a Mixed Number from a Model", presetOf: "mixed_numbers_intro" },
    ],
    fraction_operations: [
        // Grade 4 fraction operations
        { v: "add_fractions_like", l: "Add Fractions (Like Denom) (Visual)" },
        { v: "sub_fractions_like", l: "Subtract Fractions (Like Denom) (Visual)" },
        { v: "add_mixed_like", l: "Add Mixed Numbers (Like Denom) (Visual)" },
        { v: "sub_mixed_like", l: "Subtract Mixed Numbers (Like Denom) (Visual)" },
        { v: "mult_frac_whole", l: "Fraction × Whole Number (Visual)" },
        { v: "decompose_fractions", l: "Decompose to Unit Fractions (Visual)" },
        { v: "frac_word_problems", l: "Fraction Word Problems (+/−) (Visual)" },
        { v: "frac_word_problems_plain", l: "Fraction Word Problems (No Pictures)" },
        { v: "frac_10_100", l: "Fractions /10 as /100 (Visual)" },
        // Grade 5 fraction operations
        { v: "add_frac_unlike", l: "Add Fractions (Unlike Denom) (Visual)" },
        { v: "sub_frac_unlike", l: "Subtract Fractions (Unlike Denom) (Visual)" },
        { v: "add_mixed_unlike", l: "Add Mixed Numbers (Unlike Denom) (Visual)" },
        { v: "sub_mixed_unlike", l: "Subtract Mixed Numbers (Unlike Denom) (Visual)" },
        // Non-visual fraction operations (clean arithmetic)
        { v: "add_frac_like_nv", l: "Add Fractions (Like Denom) (No Visuals)" },
        { v: "sub_frac_like_nv", l: "Subtract Fractions (Like Denom) (No Visuals)" },
        { v: "add_frac_unlike_nv", l: "Add Fractions (Unlike Denom) (No Visuals)" },
        { v: "sub_frac_unlike_nv", l: "Subtract Fractions (Unlike Denom) (No Visuals)" },
        { v: "add_mixed_like_nv", l: "Add Mixed Numbers (Like Denom) (No Visuals)" },
        { v: "sub_mixed_like_nv", l: "Subtract Mixed Numbers (Like Denom) (No Visuals)" },
        { v: "add_mixed_unlike_nv", l: "Add Mixed Numbers (Unlike Denom) (No Visuals)" },
        { v: "sub_mixed_unlike_nv", l: "Subtract Mixed Numbers (Unlike Denom) (No Visuals)" },
        { v: "mult_frac_whole_nv", l: "Fraction × Whole Number (No Visuals)" },
        { v: "decompose_frac_nv", l: "Decompose to Unit Fractions (No Visuals)" },
        { v: "frac_10_100_nv", l: "Fractions /10 as /100 (No Visuals)" },
        { v: "mult_frac_frac_nv", l: "Fraction × Fraction (No Visuals)" },
        { v: "div_unit_frac_nv", l: "Divide with Unit Fractions (No Visuals)" },
        { v: "frac_as_div_nv", l: "Fraction as Division (No Visuals)" },
        { v: "frac_as_div_word", l: "Fraction as Division Word Problems" },
        { v: "mult_scaling_nv", l: "Multiplication as Scaling (No Visuals)" },
        { v: "mult_frac_frac", l: "Fraction × Fraction (Visual)" },
        { v: "div_unit_fraction", l: "Divide with Unit Fractions (Visual)" },
        { v: "frac_as_division", l: "Fraction as Division (a/b = a÷b) (Visual)" },
        { v: "mult_scaling", l: "Multiplication as Scaling (Visual)" },
        { v: "frac_mult_word", l: "Fraction Mult/Div Word Problems (Visual)" },
        { v: "frac_mult_word_plain", l: "Fraction Mult/Div Word (No Pictures)" },
        { v: "frac_word_mixed", l: "Mixed Fraction Word Problems (Visual)" },
        { v: "frac_word_mixed_plain", l: "Mixed Fraction Word Problems (No Pictures)" },
        { v: "mixed_fraction_ops", l: "Mixed Fraction Operations" },
        { v: "estimate_frac_ops", l: "Estimate Fraction Sums/Differences" },
        // APPENDED 2026-10-17 — PRESET skills, batch 2 (skill-presets.js; owner: every "ask owner" row is a preset).
        { v: "unit_frac_div_whole", l: "Divide a Unit Fraction by a Whole Number", presetOf: "div_unit_frac_nv" },
        { v: "whole_div_unit_frac", l: "Divide a Whole Number by a Unit Fraction", presetOf: "div_unit_frac_nv" },
    ],
    decimals: [
        { v: "add_decimal", l: "Adding Decimals" },
        { v: "sub_decimal", l: "Subtracting Decimals" },
        { v: "mult_decimal", l: "Multiplying Decimals" },
        { v: "div_decimal", l: "Dividing Decimals" },
        { v: "compare_decimal", l: "Comparing Decimals" },
        { v: "compare_thousandths", l: "Compare Decimals to Thousandths" },
        { v: "round_decimals", l: "Round Decimals (Visual)" },
        { v: "round_thousandths", l: "Round Thousandths" },
        { v: "order_decimals", l: "Order Decimals" },
        { v: "decimal_nl_drag", l: "Place Decimals on a Number Line" },
        { v: "mixed_decimals", l: "Mixed Decimals" },
        // APPENDED 2026-10-17 — PRESET skills, batch 2 (skill-presets.js; owner: every "ask owner" row is a preset).
        { v: "div_decimal_by_whole", l: "Divide a Decimal by a Whole Number", presetOf: "div_decimal" },
        { v: "div_by_decimal", l: "Divide by a Decimal", presetOf: "div_decimal" },
        { v: "round_to_tenth", l: "Round Decimals to the Nearest Tenth", presetOf: "round_thousandths" },
        { v: "round_to_hundredth", l: "Round Decimals to the Nearest Hundredth", presetOf: "round_thousandths" },
    ],
    conversions: [
        { v: "f_to_d", l: "Fraction → Decimal" },
        { v: "d_to_f", l: "Decimal → Fraction" },
        { v: "f_to_p", l: "Fraction → Percent" },
        { v: "p_to_f", l: "Percent → Fraction" },
        { v: "d_to_p", l: "Decimal → Percent" },
        { v: "p_to_d", l: "Percent → Decimal" },
        { v: "percent_visual", l: "Percent Grid (Visual)" },
        { v: "percent_of_number", l: "Percent of a Number" },
        { v: "find_whole_from_pct", l: "Find the Whole from Percent" },
        { v: "order_fdp", l: "Order Fractions, Decimals & Percents" },
        // Phase 5 batch 3: Grade 6 ratio/rate skills
        { v: "ratio_intro", l: "Write Ratios (a:b)" },
        { v: "unit_rate_intro", l: "Compute Unit Rates" },
        { v: "double_num_line", l: "Double Number Lines (Visual)" },
        { v: "mixed_conversions", l: "Mixed Conversions" },
        // Grade 6 — equivalent ratios + ratio tables (6.RP.A)
        { v: "equiv_ratios", l: "Equivalent Ratios" },
        { v: "ratio_tables", l: "Ratio Tables (Find Missing Value)" },
        // APPENDED 2026-10-17 — PRESET skills, batch 2 (skill-presets.js; owner: every "ask owner" row is a preset).
        { v: "ratio_part_to_part", l: "Write a Part-to-Part Ratio", presetOf: "ratio_intro" },
        { v: "ratio_simplest_form", l: "Write a Ratio in Simplest Form", presetOf: "equiv_ratios" },
        { v: "ratio_equivalent_or_not", l: "Equivalent Ratios: Yes or No?", presetOf: "equiv_ratios" },
    ],
    frac_dec_mixed: [
        { v: "fractions_all", l: "All Fraction Skills" },
        { v: "decimals_all", l: "All Decimal Skills" },
        { v: "conversions_all", l: "All Conversion Skills" },
        { v: "fdp_all", l: "All FDP Skills" },
    ],
    
    // ========== DOMAIN 3: GEOMETRY & MEASUREMENT ==========
    shapes_early: [
        { v: "name_2d_shapes", l: "Identify 2D Shapes (Visual)" },
        { v: "name_3d_shapes", l: "Identify 3D Shapes (Visual)" },
        { v: "shape_name_match_2d", l: "Match Names to 2D Shapes" },
        { v: "shape_name_match_3d", l: "Match Names to 3D Shapes" },
        { v: "shape_positions", l: "Shape Positions: Above/Below/Beside (Visual)" },
        { v: "shape_corners_count", l: "Count Corners on a Shape (Visual)" },
        { v: "count_edges_faces_vertices", l: "Count Edges, Faces & Vertices on 3D Shape (Visual)" },
        { v: "count_sides_vertices_2d", l: "Count Sides & Vertices on 2D Shape (Visual)" },
        { v: "order_objects_length", l: "Order Objects by Length (Visual)" },
        { v: "measure_nonstandard", l: "Measure with Non-Standard Units (Visual)" },
        { v: "compose_shapes", l: "Combine Shapes (Visual)" },
        { v: "compose_hexagon", l: "Compose a Hexagon from Pattern Blocks" },
        { v: "compose_rect_from_squares", l: "Compose a Rectangle from Squares" },
        { v: "partition_shapes", l: "Halves/Thirds/Fourths (Visual)" },
        { v: "shape_attributes", l: "Shapes by Attributes (Visual)" },
        { v: "compose_from_attributes", l: "Find Shapes by Attributes (Multi-Select)" },
        { v: "mixed_shapes_early", l: "Mixed Early Shapes" },
    ],
    area_perimeter: [
        { v: "perimeter_intro", l: "Perimeter Intro - Sum the Sides (Visual)" },
        { v: "area_unit_squares", l: "Area - Unit Square Counting (Visual)" },
        { v: "perimeter_grid", l: "Perimeter - Grid Counting (Visual)" },
        { v: "perimeter", l: "Perimeter Only" },
        { v: "area", l: "Area Only" },
        { v: "area_perimeter", l: "Area AND Perimeter" },
        { v: "area_distributive_visual", l: "Distributive Area Model (Visual)" },
        { v: "area_triangle", l: "Area of a Triangle (b×h÷2)" },
        { v: "area_polygon_decompose", l: "Decompose Polygon Area (L/T/U)" },
        { v: "composite_shapes", l: "Composite Shapes (L, T, U)" },
        { v: "volume", l: "Volume (Rectangular Prisms)" },
        { v: "volume_composite", l: "Composite 3D Volume (Visual)" },
        { v: "mixed_area_perimeter", l: "Mixed Area & Perimeter" },
        // APPENDED 2026-10-17 — PRESET skills, batch 2 (skill-presets.js; owner: every "ask owner" row is a preset).
        { v: "area_missing_side", l: "Find a Missing Side from the Area", presetOf: "area" },
        { v: "perimeter_missing_side", l: "Find a Missing Side from the Perimeter", presetOf: "perimeter" },
        { v: "volume_missing_edge", l: "Find a Missing Edge from the Volume", presetOf: "volume" },
        { v: "composite_area_perimeter", l: "Area and Perimeter of Composite Shapes", presetOf: "composite_shapes" },
    ],
    angles_lines: [
        { v: "identify_angles", l: "Identify Angles" },
        { v: "measure_angles", l: "Measure/Estimate Angles" },
        { v: "identify_lines", l: "Identify Lines (∥, ⊥)" },
        { v: "symmetry", l: "Lines of Symmetry" },
        { v: "place_symmetry_lines", l: "Draw Lines of Symmetry" },
        { v: "additive_angles", l: "Two Angles Sum (Visual)" },
        { v: "mixed_angles_lines", l: "Mixed Angles & Lines" },
        // APPENDED 2026-10-17 — PRESET skills, batch 2 (skill-presets.js; owner: every "ask owner" row is a preset).
        { v: "angles_in_right_angle", l: "Missing Angle in a Right Angle (90°)", presetOf: "additive_angles" },
        { v: "angles_on_straight_line", l: "Angles on a Straight Line (180°)", presetOf: "additive_angles" },
        { v: "angles_around_point", l: "Angles Around a Point (360°)", presetOf: "additive_angles" },
    ],
    shapes_classify: [
        { v: "classify_triangles", l: "Classify Triangles" },
        { v: "classify_quads", l: "Classify Quadrilaterals" },
        { v: "hotspot_quads", l: "Circle the Quadrilaterals" },
        { v: "net_identify", l: "Identify Net of 3D Shape (Visual)" },
        { v: "cross_section_3d", l: "Cross-Section of 3D Shape (Visual)" },
        { v: "mixed_shapes", l: "Mixed Shape Classification" },
    ],
    coordinates: [
        { v: "coordinate_q1", l: "Coordinates (Quadrant I)" },
        { v: "coordinate_all", l: "Coordinates (All 4 Quadrants)" },
        { v: "coordinate_graph", l: "Coordinate Graphing" },
        { v: "coord_distance_q1", l: "Distance Between Points (Visual, Q1)" },
        { v: "coord_polygon", l: "Polygon on Coord Grid (Side Lengths/Perimeter)" },
        { v: "net_surface_area", l: "Net → Surface Area (Visual)" },
        { v: "geo_reflect", l: "Reflections (Visual, MC)" },
        { v: "geo_rotate", l: "Rotations (Visual, MC)" },
        { v: "geo_translate", l: "Translations (Visual, MC)" },
        { v: "mixed_coordinates", l: "Mixed Coordinates" },
        // APPENDED 2026-10-17 — PRESET skills, batch 2 (skill-presets.js; owner: every "ask owner" row is a preset).
        { v: "coordinates_read_q1", l: "Read Coordinates in the First Quadrant", presetOf: "coordinate_q1" },
        { v: "coordinates_plot_q1", l: "Plot Points in the First Quadrant", presetOf: "coordinate_q1" },
        { v: "coordinates_read_all", l: "Read Coordinates in All Four Quadrants", presetOf: "coordinate_all" },
        { v: "coordinates_plot_all", l: "Plot Points in All Four Quadrants", presetOf: "coordinate_all" },
        { v: "reflect_x_axis", l: "Reflect a Shape in the x-Axis", presetOf: "geo_reflect" },
        { v: "reflect_y_axis", l: "Reflect a Shape in the y-Axis", presetOf: "geo_reflect" },
        { v: "rotate_half_turn", l: "Rotate a Shape a Half Turn (180°)", presetOf: "geo_rotate" },
        { v: "rotate_quarter_turn", l: "Rotate a Shape a Quarter Turn (90°)", presetOf: "geo_rotate" },
        { v: "rotate_three_quarter_turn", l: "Rotate a Shape a Three-Quarter Turn (270°)", presetOf: "geo_rotate" },
        { v: "translate_right_up", l: "Translate a Shape Right and Up", presetOf: "geo_translate" },
        { v: "translate_left_up", l: "Translate a Shape Left and Up", presetOf: "geo_translate" },
        { v: "translate_right_down", l: "Translate a Shape Right and Down", presetOf: "geo_translate" },
        { v: "translate_left_down", l: "Translate a Shape Left and Down", presetOf: "geo_translate" },
    ],
    measurement: [
        // Time Reading Skills
        { v: "time_hour", l: "Time to the Hour" },
        { v: "time_half_hour", l: "Time to Half Hour" },
        { v: "time_quarter", l: "Time to Quarter Hour" },
        { v: "time_5min", l: "Time to 5 Minutes" },
        { v: "time_1min", l: "Time to the Minute" },
        // Time Matching Skills
        { v: "time_analog_digital", l: "Analog and Digital Time" },
        { v: "time_match_clock", l: "Find the Clock for a Time" },
        // Order Clocks (drag chronologically)
        { v: "order_clocks_analog_asc", l: "Put Clocks in Order, Earliest First" },
        { v: "order_clocks_analog_desc", l: "Put Clocks in Order, Latest First" },
        { v: "order_clocks_digital_asc", l: "Put Digital Times in Order, Earliest First" },
        { v: "order_clocks_digital_desc", l: "Put Digital Times in Order, Latest First" },
        // Elapsed Time Skills
        { v: "elapsed_30min", l: "30 Minutes Later or Earlier" },
        { v: "elapsed_hour", l: "Hours Later or Earlier" },
        { v: "elapsed_15min", l: "15, 30, 45 Minutes Later or Earlier" },
        { v: "elapsed_mixed", l: "Hours and Minutes Later" },
        { v: "elapsed_find_duration", l: "How Long From Start to End?" },
        // Visual Elapsed Time (two clocks shown)
        { v: "elapsed_visual_easy", l: "Time Between Two Clocks (30 Minutes)" },
        { v: "elapsed_visual_medium", l: "Time Between Two Clocks (15 Minutes)" },
        { v: "elapsed_visual_hard", l: "Time Between Two Clocks (5 Minutes)" },
        // Other Measurement
        { v: "heavier_lighter_visual", l: "Heavier or Lighter? (Visual)" },
        { v: "pictograph_intro", l: "Picture Graph Intro (Visual)" },
        { v: "bar_graph_intro", l: "Bar Graph Intro (Visual)" },
        { v: "reading_ruler", l: "Reading a Ruler (Visual)" },
        { v: "reading_ruler_hard", l: "Reading a Ruler - Quarter Inches (Visual)" },
        { v: "money_count", l: "Count Coins and Notes" },
        { v: "money", l: "Add Money" },
        { v: "equiv_coin_sets", l: "Do the Coins Make the Amount?" },
        { v: "enough_money", l: "Is There Enough Money?" },
        { v: "make_change_least_coins", l: "Make an Amount With the Fewest Coins" },
        { v: "temperature", l: "Temperature (°C/°F)" },
        { v: "capacity", l: "Capacity/Volume Units" },
        { v: "unit_conversions", l: "Measurement Conversions (Visual)" },
        { v: "length_customary", l: "Customary Length (in/ft/yd/mi)" },
        { v: "length_metric", l: "Metric Length (mm/cm/m/km)" },
        { v: "unit_conversion_word", l: "Unit Conversion Word Problems" },
        { v: "mass_volume_liquid", l: "Grams, kg, Liters (Visual)" },
        { v: "estimate_length", l: "Estimate Lengths (Visual)" },
        { v: "mixed_measurement", l: "Mixed Measurement" },
        { v: "mixed_time", l: "Mixed Time Skills" },
        // P10 appends, 2026-09-25 (design/research/time-money.md §18). APPEND ONLY, never reorder.
        { v: "clock_parts", l: "Parts of a Clock" },
        { v: "time_fives_ring", l: "Count the Minutes by Fives" },
        { v: "time_sense", l: "a.m. or p.m.?" },
        { v: "elapsed_find_start", l: "Find the Start Time" },
        { v: "coin_value", l: "Coins and Notes by Value" },
        { v: "money_notation", l: "Write an Amount of Money" },
        { v: "money_change", l: "Find the Change" },
        { v: "money_compare", l: "Which Has More Money?" },
        // APPENDED 2026-10-17 — PRESET skills, batch 2 (skill-presets.js; owner: every "ask owner" row is a preset).
        { v: "count_notes", l: "Count Notes (Bills)", presetOf: "money_count" },
        { v: "count_notes_and_coins", l: "Count Notes and Coins", presetOf: "money_count" },
        { v: "convert_feet_to_inches", l: "Convert Feet to Inches", presetOf: "length_customary" },
        { v: "convert_yards_to_feet", l: "Convert Yards to Feet", presetOf: "length_customary" },
        { v: "convert_yards_to_inches", l: "Convert Yards to Inches", presetOf: "length_customary" },
        { v: "convert_miles_to_feet", l: "Convert Miles to Feet", presetOf: "length_customary" },
        { v: "convert_cm_to_mm", l: "Convert Centimeters to Millimeters", presetOf: "length_metric" },
        { v: "convert_m_to_cm", l: "Convert Meters to Centimeters", presetOf: "length_metric" },
        { v: "convert_m_to_mm", l: "Convert Meters to Millimeters", presetOf: "length_metric" },
        { v: "convert_km_to_m", l: "Convert Kilometers to Meters", presetOf: "length_metric" },
        { v: "clock_hands", l: "The Hour Hand and the Minute Hand", presetOf: "clock_parts" },
        { v: "minutes_by_fives_all", l: "Write All the Minutes by Fives", presetOf: "time_fives_ring" },
        { v: "order_notes", l: "Put Notes in Order by Value", presetOf: "coin_value" },
        { v: "money_amount_in_words", l: "Write an Amount of Money from Words", presetOf: "money_notation" },
    ],
    geo_mixed: [
        { v: "geometry_all", l: "All Geometry Skills" },
        { v: "measurement_all", l: "All Measurement Skills" },
        { v: "geo_meas_all", l: "All Geometry & Measurement" },
    ],
    
    // ========== DOMAIN 4: DATA & STATISTICS ==========
    graphs: [
        { v: "bar_graph", l: "Bar Graphs" },
        { v: "build_bar_graph", l: "Build a Bar Graph" },
        { v: "pictograph", l: "Pictographs" },
        { v: "build_pictograph", l: "Build a Pictograph" },
        { v: "tally_chart", l: "Tally Charts" },
        { v: "line_plot", l: "Line Plots" },
        { v: "line_plot_g2", l: "Line Plots (Grade 2)" },
        { v: "line_plot_fractions", l: "Line Plots with Fractions (Visual)" },
        { v: "pie_chart", l: "Pie Charts" },
        { v: "mixed_graphs", l: "Mixed Graphs" },
        // APPENDED 2026-10-17 — PRESET skills, batch 2 (skill-presets.js; owner: every "ask owner" row is a preset).
        { v: "pictograph_how_many_more", l: "Pictographs: How Many More?", presetOf: "pictograph" },
        { v: "bar_graph_how_many_more", l: "Bar Graphs: How Many More?", presetOf: "bar_graph" },
        { v: "tally_how_many_more", l: "Tally Charts: How Many More?", presetOf: "tally_chart" },
    ],
    data_analysis: [
        { v: "mean", l: "Mean (Average)" },
        { v: "median", l: "Median" },
        { v: "mode", l: "Mode" },
        { v: "range", l: "Range" },
        // Phase 5 batch 3: Grade 5/6 plot reading
        { v: "box_plot_intro", l: "Box Plot - Median, IQR, Range (Visual)" },
        { v: "histogram_read", l: "Read a Histogram (Visual)" },
        // Grade 6 — Statistics & Probability (6.SP)
        { v: "mad", l: "Mean Absolute Deviation (MAD)" },
        { v: "statistical_question", l: "Identify Statistical Questions" },
        { v: "mixed_data_analysis", l: "Mixed Data Analysis" },
        // APPENDED 2026-10-17 — PRESET skills, batch 2 (skill-presets.js; owner: every "ask owner" row is a preset).
        { v: "box_plot_quartiles", l: "Quartiles and the Interquartile Range (Box Plot)", presetOf: "box_plot_intro" },
    ],
    probability: [
        { v: "probability_basic", l: "Basic Probability" },
        { v: "mixed_probability", l: "Mixed Probability" },
    ],
    data_mixed: [
        { v: "data_stats_all", l: "All Data & Stats Skills" },
    ],
    
    // ========== DOMAIN 5: ALGEBRAIC THINKING ==========
    patterns: [
        { v: "seq_2", l: "Count by 2s" },
        { v: "seq_5", l: "Count by 5s" },
        { v: "seq_10", l: "Count by 10s" },
        { v: "count_by_fill", l: "Count-By Fill-In (1-12)" },
        { v: "skip_count_line", l: "Skip counting on a number line (2s, 5s, 10s)" },
        { v: "skip_count_grid", l: "Skip counting by 2s, 5s and 10s (rows)" },
        { v: "count_by_step_up", l: "Count Up by Step (Grid)" },
        { v: "count_by_step_down", l: "Count Down by Step (Grid)" },
        { v: "count_by_powers_of_10", l: "Count by Powers of 10 (Grid)" },
        { v: "double", l: "Doubling" },
        { v: "halve", l: "Halving" },
        { v: "shape_pattern", l: "Shape Patterns (Visual)" },
        { v: "number_pattern", l: "Number Patterns" },
        { v: "pattern_relationship", l: "Two Patterns, Find Relationship (Visual)" },
        { v: "mixed_patterns", l: "Mixed Patterns" },
        // APPENDED 2026-09-25 (owner): count on / back / double from ones to thousands, with the rule.
        { v: "number_patterns_rule", l: "Number Patterns: Count On, Count Back, Double" },
        { v: "notice_patterns", l: "What Do You Notice? Even and Odd Products, Pattern Features" },
        { v: "growing_shape_patterns", l: "Growing Shape Patterns: Draw and Count the Next Term" },
        { v: "pattern_features", l: "Features of a Number Pattern: Odd, Even and Ones Digits", presetOf: "notice_patterns" },
        { v: "follow_given_rule", l: "Follow a Given Rule: Extend a Number Pattern", presetOf: "number_patterns_rule" },
    ],
    algebra: [
        { v: "tape_diagram", l: "Tape Diagrams / Bar Models (Visual)" },
        { v: "tape_diagram_plain", l: "Tape Diagrams (No Pictures)" },
        { v: "multi_step_word", l: "Multi-Step Word Problems (Visual)" },
        { v: "multi_step_word_plain", l: "Multi-Step Word Problems (No Pictures)" },
        { v: "solve_unknown", l: "Solve for Unknown (x + 5 = 12)" },
        { v: "balance_addsub", l: "Balance Equations (7 + 5 = __ + 3) (MAP)" },
        { v: "write_expression", l: "Write Expressions from Words" },
        { v: "evaluate_expression", l: "Evaluate Expressions (Easy)" },
        { v: "evaluate_expression_hard", l: "Evaluate Expressions (Multi-Step)" },
        { v: "inequalities", l: "Inequalities (>, <, ≥, ≤)" },
        // Grade 6 — Expressions & Equations (6.EE)
        { v: "combine_like_terms", l: "Combine Like Terms" },
        { v: "distributive_expr", l: "Distributive Property of Expressions" },
        { v: "function_table_easy", l: "Function Tables - Easy (Visual)" },
        { v: "function_table_hard", l: "Function Tables - Hard (Visual)" },
        { v: "algebra_word_mixed", l: "Mixed Algebra Word Problems (Visual)" },
        { v: "algebra_word_mixed_plain", l: "Mixed Algebra Word Problems (No Pictures)" },
        { v: "solve_eq_addsub", l: "Solve One-Step Equations (+/−)" },
        { v: "solve_eq_multdiv", l: "Solve One-Step Equations (×/÷)" },
        { v: "solve_eq_twostep", l: "Solve Two-Step Equations" },
        { v: "write_equation", l: "Write Equations from Words" },
        { v: "build_expr_addsub", l: "Build the Expression: +/−" },
        { v: "build_expr_multdiv", l: "Build the Expression: ×/÷" },
        { v: "mixed_algebra", l: "Mixed Algebra" },
        // APPENDED 2026-10-17 — PRESET skills, batch 2 (skill-presets.js; owner: every "ask owner" row is a preset).
        { v: "solve_x_plus_a", l: "Solve x + a = b", presetOf: "solve_eq_addsub" },
        { v: "solve_x_minus_a", l: "Solve x − a = b", presetOf: "solve_eq_addsub" },
        { v: "solve_ax_eq_b", l: "Solve ax = b", presetOf: "solve_eq_multdiv" },
        { v: "solve_x_div_a", l: "Solve x ÷ a = b", presetOf: "solve_eq_multdiv" },
        { v: "solve_ax_plus_b", l: "Solve ax + b = c", presetOf: "solve_eq_twostep" },
        { v: "solve_ax_minus_b", l: "Solve ax − b = c", presetOf: "solve_eq_twostep" },
        { v: "solve_x_div_a_plus_b", l: "Solve x ÷ a + b = c", presetOf: "solve_eq_twostep" },
        { v: "solve_bracket_div", l: "Solve (x − b) ÷ a = c", presetOf: "solve_eq_twostep" },
        { v: "write_equation_story", l: "Write an Equation for a Story", presetOf: "write_equation" },
        { v: "factor_out_gcf", l: "Factor Out the Greatest Common Factor", presetOf: "distributive_expr" },
        { v: "function_table_find_rule", l: "Function Tables: Find the Rule", presetOf: "function_table_easy" },
        { v: "function_table_find_inputs", l: "Function Tables: Find the Missing In Numbers", presetOf: "function_table_easy" },
        // APPENDED 2026-10-30 - PRESET skills of detailed lesson 7 (3.OA.D.8; skill-presets.js): the two-step story
        // options msOps / msLetter / msCheck that teach a lesson of their own.
        { v: "two_step_mult_div_first", l: "Two-Step Word Problems: Multiply or Divide First", presetOf: "multi_step_word_plain" },
        { v: "two_step_add_then_mult", l: "Two-Step Word Problems: Add or Take Away, Then Multiply", presetOf: "multi_step_word_plain" },
        { v: "two_step_add_then_div", l: "Two-Step Word Problems: Add or Take Away, Then Divide", presetOf: "multi_step_word_plain" },
        { v: "two_step_letter_equation", l: "Two-Step Word Problems: One Equation With a Letter", presetOf: "multi_step_word_plain" },
        { v: "two_step_estimate_check", l: "Two-Step Word Problems: Estimate to Check", presetOf: "multi_step_word_plain" },
    ],
    order_of_operations: [
        { v: "oop_easy", l: "OoO Easy: Two Ops, No Parens" },
        { v: "oop_medium", l: "OoO Medium: Parentheses" },
        { v: "oop_hard", l: "OoO Hard: Brackets & Exponents" },
        { v: "two_ops_no_paren", l: "Level 1: Two Operations" },
        { v: "three_ops_no_paren", l: "Level 2: Three Operations" },
        { v: "multi_ops_no_paren", l: "Level 3: Four to Six Operations" },
        { v: "paren_simple", l: "Level 4: Simple Parentheses" },
        { v: "paren_multi", l: "Level 5: Multiple Ops with Parens" },
        { v: "nested_complex", l: "Level 6: Complex Nested Brackets" },
        { v: "exponents_simple", l: "Level 7: Exponents" },
        { v: "compare_expressions", l: "Compare Expressions (=, ≠, <, >)" },
        { v: "mixed_order_ops", l: "Mixed Order of Operations" },
        // APPENDED 2026-10-17 — PRESET skills, batch 2 (skill-presets.js; owner: every "ask owner" row is a preset).
        { v: "square_numbers", l: "Square Numbers (5²)", presetOf: "exponents_simple" },
        { v: "cube_numbers", l: "Cube Numbers (5³)", presetOf: "exponents_simple" },
    ],
    placevalue: [
        { v: "more_less_10", l: "1 More, 1 Less, 10 More, 10 Less" },
        { v: "more_less_100", l: "10 More, 10 Less, 100 More, 100 Less" },
        { v: "place_value_disks", l: "Read Place-Value Disks" },
        { v: "pv_disks_build", l: "Draw Place-Value Disks for a Number" },
        { v: "pv_digit_drag", l: "Write the Digits in a Place-Value Chart" },
        { v: "number_word_names", l: "Choose the Word Name" },
        { v: "place_value_10x", l: "Multiply and Divide by 10, 100, 1,000" },
        { v: "identify", l: "Name the Place" },
        { v: "value", l: "Value of a Digit" },
        { v: "compare", l: "Compare Numbers (>, <, =)" },
        { v: "expand", l: "Expanded Form" },
        { v: "combine", l: "Standard Form" },
        { v: "order_least_to_greatest", l: "Order: Least to Greatest" },
        { v: "order_greatest_to_least", l: "Order: Greatest to Least" },
        { v: "mixed_placevalue", l: "Mixed Place Value" },
        // P9 appends, 2026-09-25 (§18) — APPEND ONLY, after every existing id.
        { v: "unit_form", l: "Unit Form (4 hundreds 7 tens 6 ones)" },
        // APPENDED 2026-10-17 — PRESET skill (skill-presets.js): expand with its notation form set.
        { v: "expanded_notation", l: "Write Numbers in Expanded Notation", presetOf: "expand" },
        // APPENDED 2026-10-17 — PRESET skills, batch 2 (skill-presets.js; owner: every "ask owner" row is a preset).
        { v: "digit_value_unit_form", l: "Value of a Digit in Unit Form (7 Hundreds)", presetOf: "value" },
        { v: "digit_value_notation", l: "Value of a Digit in Expanded Notation (7 × 100)", presetOf: "value" },
        { v: "count_pv_disks", l: "Count the Place-Value Disks in One Place", presetOf: "place_value_disks" },
        // APPENDED 2026-10-30 — PRESET skills (skill-presets.js; detailed lesson 6, 4.NBT.A.1): value form "times".
        { v: "ten_times_value", l: "10 Times and One Tenth: the Same Digit One Place Apart", presetOf: "value" },
        { v: "one_tenth_value", l: "One Tenth of a Digit's Value (One Place Right)", presetOf: "value" },
        { v: "ten_times_story", l: "How Many Times as Many? (700 ÷ 70 = 10)", presetOf: "value" },
        // APPENDED 2026-12-31 — PRESET skill (skill-presets.js; owner request): compare with only "Numbers to" 10,000,000 ticked.
        { v: "compare_to_ten_million", l: "Compare Numbers to 10,000,000", presetOf: "compare" },
    ],
    number_sense: [
        { v: "rounding_visual", l: "Round on a Number Line" },
        { v: "nearest_10", l: "Round to Nearest 10" },
        { v: "nearest_100", l: "Round to Nearest 100" },
        { v: "nearest_1000", l: "Round to Nearest 1,000" },
        { v: "nearest_10000", l: "Round to Nearest 10,000" },
        { v: "nearest_100000", l: "Round to Nearest 100,000" },
        { v: "nearest_million", l: "Round to Nearest 1,000,000" },
        { v: "round_sort_10", l: "Rounding Sort: Nearest 10" },
        { v: "round_sort_100", l: "Rounding Sort: Nearest 100" },
        { v: "round_sort_1000", l: "Rounding Sort: Nearest 1,000" },
        { v: "round_sort_10000", l: "Rounding Sort: Nearest 10,000" },
        { v: "round_sort_100000", l: "Rounding Sort: Nearest 100,000" },
        { v: "round_sort_million", l: "Rounding Sort: Nearest 1,000,000" },
        { v: "round_sort_tenths", l: "Rounding Sort: Nearest Tenth" },
        { v: "round_sort_hundredths", l: "Rounding Sort: Nearest Hundredth" },
        { v: "estimate_sum", l: "Estimate Sums" },
        { v: "estimate_diff", l: "Estimate Differences" },
        { v: "estimate_sums_diffs", l: "Estimate Sums & Differences" },
        { v: "estimate_products", l: "Estimate Products" },
        { v: "estimate_quotient", l: "Estimate Quotients" },
        { v: "rounding_table", l: "Rounding Table" },
        { v: "make_a_ten", l: "Make a Ten Strategy" },
        { v: "doubles_near_doubles", l: "Doubles & Near Doubles" },
        { v: "compensation", l: "Compensation Strategy" },
        { v: "mixed_number_sense", l: "Mixed Rounding & Estimation" },
        // P9 appends, 2026-09-25 (§18) — APPEND ONLY, after every existing id.
        { v: "between_tens", l: "Find the Two Tens a Number Is Between" },
        { v: "place_on_number_line", l: "Mark a Number on a Number Line" },
        // Owner request 2026-09-25 (round on number lines to the thousands and beyond) — APPEND ONLY.
        { v: "round_nl_thousands", l: "Round on a Number Line: Thousands" },
        { v: "round_nl_ten_thousands", l: "Round on a Number Line: Ten Thousands" },
        { v: "round_nl_hundred_thousands", l: "Round on a Number Line: Hundred Thousands" },
        // APPENDED 2026-10-17 — PRESET skill (skill-presets.js): doubles with only the near doubles.
        { v: "near_doubles", l: "Near Doubles (Doubles Plus One, Doubles Minus One)", presetOf: "doubles_near_doubles" },
        // APPENDED 2026-10-17 — PRESET skills, batch 2 (skill-presets.js; owner: every "ask owner" row is a preset).
        { v: "reasonable_quotients", l: "Is the Quotient Reasonable?", presetOf: "estimate_quotient" },
    ],
    number_theory: [
        { v: "prime_composite", l: "Prime vs Composite" },
        { v: "factors_identify", l: "Identify Factors (Circle All)" },
        { v: "factor_tchart_easy", l: "Factor T-Chart - Easy (Visual)" },
        { v: "factor_tchart_medium", l: "Factor T-Chart - Medium (Visual)" },
        { v: "factor_tchart_hard", l: "Factor T-Chart - Hard (Visual)" },
        { v: "factor_links_easy", l: "Factor Links - Easy (Visual)" },
        { v: "factor_links_medium", l: "Factor Links - Medium (Visual)" },
        { v: "factor_links_hard", l: "Factor Links - Hard (Visual)" },
        { v: "multiples", l: "Multiples of a Number" },
        { v: "gcf_easy", l: "Greatest Common Factor (Easy)" },
        { v: "gcf_hard", l: "Greatest Common Factor (Hard)" },
        { v: "lcm", l: "Least Common Multiple" },
        { v: "divisibility_sort", l: "Divisibility Sort" },
        { v: "mixed_number_theory", l: "Mixed Number Theory" },
        // APPENDED 2026-10-17 — PRESET skills, batch 2 (skill-presets.js; owner: every "ask owner" row is a preset).
        { v: "sort_prime_composite", l: "Sort Numbers into Prime and Composite", presetOf: "prime_composite" },
        { v: "list_multiples", l: "List the First Multiples of a Number", presetOf: "multiples" },
        { v: "missing_multiples", l: "Fill In the Missing Multiples", presetOf: "multiples" },
        { v: "common_factors", l: "Find Every Common Factor", presetOf: "common_lists" },
        { v: "common_multiples", l: "Find Every Common Multiple", presetOf: "common_lists" },
        // APPENDED 2027-01-01 — common-lists card: two labelled lists, then the numbers in both (Y5.B3.S2 / S4, Y6.B2.S2 / S3), and the
        // PRESET where the pupil writes both factor lists. common_factors / common_multiples above open this host since the same day.
        { v: "common_lists", l: "Common Factors and Common Multiples (Lists)" },
        { v: "common_factors_write_lists", l: "Common Factors: Write Both Lists", presetOf: "common_lists" },
        // APPENDED 2027-01-01 - NEW skill (card design/cards/square-cube): WRM Y5.B3.S6 / S7, Y6.B2.S6 and 6.EE.A.1, and its five
        // PRESETS (sqTask square / cube / check / power / cubecheck). The notation-only pages stay order_of_operations:square_numbers / cube_numbers.
        { v: "square_and_cube_numbers", l: "Square and Cube Numbers" },
        { v: "square_number_arrays", l: "Square Numbers with Arrays", presetOf: "square_and_cube_numbers" },
        { v: "cube_number_blocks", l: "Cube Numbers with Blocks", presetOf: "square_and_cube_numbers" },
        { v: "is_it_square", l: "Is It a Square Number?", presetOf: "square_and_cube_numbers" },
        { v: "write_as_power", l: "Write a Repeated Product as a Power", presetOf: "square_and_cube_numbers" },
        { v: "is_it_cube", l: "Is It a Cube Number?", presetOf: "square_and_cube_numbers" },
    ],
    algebra_mixed: [
        { v: "patterns_all", l: "All Pattern Skills" },
        { v: "algebra_all", l: "All Algebra Skills" },
        { v: "order_ops_all", l: "All Order of Operations" },
        { v: "placevalue_all", l: "All Place Value Skills" },
        { v: "number_sense_all", l: "All Number Sense Skills" },
        { v: "number_theory_all", l: "All Number Theory Skills" },
        { v: "algebraic_all", l: "All Algebraic Thinking" },
    ],
    
    // ========== ALL DOMAINS MIXED ==========
    all_mixed: [
        { v: "all_domains_mixed", l: "All Skills from All Domains" },
        { v: "custom_mixed", l: "Custom Mixed (From Settings)" },
        { v: "grade_k_mixed", l: "All Kindergarten Skills" },
        { v: "grade_1_mixed", l: "All Grade 1 Skills" },
        { v: "grade_2_mixed", l: "All Grade 2 Skills" },
        { v: "grade_3_mixed", l: "All Grade 3 Skills" },
        { v: "grade_4_mixed", l: "All Grade 4 Skills" },
        { v: "grade_5_mixed", l: "All Grade 5 Skills" },
        { v: "grade_6_mixed", l: "All Grade 6 Skills" },
    ],

    // ========== DOMAIN: MATH VOCABULARY ==========
    vocabulary: [
        { v: "vocab_grade_K", l: "Math Vocabulary – Kindergarten (Match)" },
        { v: "vocab_grade_1", l: "Math Vocabulary – Grade 1 (Match)" },
        { v: "vocab_grade_2", l: "Math Vocabulary – Grade 2 (Match)" },
        { v: "vocab_grade_3", l: "Math Vocabulary – Grade 3 (Match)" },
        { v: "vocab_grade_4", l: "Math Vocabulary – Grade 4 (Match)" },
        { v: "vocab_grade_5", l: "Math Vocabulary – Grade 5 (Match)" },
        { v: "vocab_grade_6", l: "Math Vocabulary – Grade 6 (Match)" },
        // Per-grade-AND-per-domain variants (43 total). Pools are filtered
        // by grade + domain in gen-vocabulary.js. Skipped combos: K/fractions,
        // 1/fractions, 3/counting, 4/counting, 5/counting, 6/counting (<3 cards).
        { v: "vocab_grade_K_operations",  l: "Math Vocabulary – Kindergarten: Operations (Match)" },
        { v: "vocab_grade_K_counting",    l: "Math Vocabulary – Kindergarten: Counting (Match)" },
        { v: "vocab_grade_K_geometry",    l: "Math Vocabulary – Kindergarten: Geometry (Match)" },
        { v: "vocab_grade_K_data",        l: "Math Vocabulary – Kindergarten: Data (Match)" },
        { v: "vocab_grade_K_algebra",     l: "Math Vocabulary – Kindergarten: Algebra (Match)" },
        { v: "vocab_grade_K_measurement", l: "Math Vocabulary – Kindergarten: Measurement (Match)" },
        { v: "vocab_grade_1_operations",  l: "Math Vocabulary – Grade 1: Operations (Match)" },
        { v: "vocab_grade_1_counting",    l: "Math Vocabulary – Grade 1: Counting (Match)" },
        { v: "vocab_grade_1_geometry",    l: "Math Vocabulary – Grade 1: Geometry (Match)" },
        { v: "vocab_grade_1_data",        l: "Math Vocabulary – Grade 1: Data (Match)" },
        { v: "vocab_grade_1_algebra",     l: "Math Vocabulary – Grade 1: Algebra (Match)" },
        { v: "vocab_grade_1_measurement", l: "Math Vocabulary – Grade 1: Measurement (Match)" },
        { v: "vocab_grade_2_operations",  l: "Math Vocabulary – Grade 2: Operations (Match)" },
        { v: "vocab_grade_2_counting",    l: "Math Vocabulary – Grade 2: Counting (Match)" },
        { v: "vocab_grade_2_fractions",   l: "Math Vocabulary – Grade 2: Fractions (Match)" },
        { v: "vocab_grade_2_geometry",    l: "Math Vocabulary – Grade 2: Geometry (Match)" },
        { v: "vocab_grade_2_data",        l: "Math Vocabulary – Grade 2: Data (Match)" },
        { v: "vocab_grade_2_algebra",     l: "Math Vocabulary – Grade 2: Algebra (Match)" },
        { v: "vocab_grade_2_measurement", l: "Math Vocabulary – Grade 2: Measurement (Match)" },
        { v: "vocab_grade_3_operations",  l: "Math Vocabulary – Grade 3: Operations (Match)" },
        { v: "vocab_grade_3_fractions",   l: "Math Vocabulary – Grade 3: Fractions (Match)" },
        { v: "vocab_grade_3_geometry",    l: "Math Vocabulary – Grade 3: Geometry (Match)" },
        { v: "vocab_grade_3_data",        l: "Math Vocabulary – Grade 3: Data (Match)" },
        { v: "vocab_grade_3_algebra",     l: "Math Vocabulary – Grade 3: Algebra (Match)" },
        { v: "vocab_grade_3_measurement", l: "Math Vocabulary – Grade 3: Measurement (Match)" },
        { v: "vocab_grade_4_operations",  l: "Math Vocabulary – Grade 4: Operations (Match)" },
        { v: "vocab_grade_4_fractions",   l: "Math Vocabulary – Grade 4: Fractions (Match)" },
        { v: "vocab_grade_4_geometry",    l: "Math Vocabulary – Grade 4: Geometry (Match)" },
        { v: "vocab_grade_4_data",        l: "Math Vocabulary – Grade 4: Data (Match)" },
        { v: "vocab_grade_4_algebra",     l: "Math Vocabulary – Grade 4: Algebra (Match)" },
        { v: "vocab_grade_4_measurement", l: "Math Vocabulary – Grade 4: Measurement (Match)" },
        { v: "vocab_grade_5_operations",  l: "Math Vocabulary – Grade 5: Operations (Match)" },
        { v: "vocab_grade_5_fractions",   l: "Math Vocabulary – Grade 5: Fractions (Match)" },
        { v: "vocab_grade_5_geometry",    l: "Math Vocabulary – Grade 5: Geometry (Match)" },
        { v: "vocab_grade_5_data",        l: "Math Vocabulary – Grade 5: Data (Match)" },
        { v: "vocab_grade_5_algebra",     l: "Math Vocabulary – Grade 5: Algebra (Match)" },
        { v: "vocab_grade_5_measurement", l: "Math Vocabulary – Grade 5: Measurement (Match)" },
        { v: "vocab_grade_6_operations",  l: "Math Vocabulary – Grade 6: Operations (Match)" },
        { v: "vocab_grade_6_fractions",   l: "Math Vocabulary – Grade 6: Fractions (Match)" },
        { v: "vocab_grade_6_geometry",    l: "Math Vocabulary – Grade 6: Geometry (Match)" },
        { v: "vocab_grade_6_data",        l: "Math Vocabulary – Grade 6: Data (Match)" },
        { v: "vocab_grade_6_algebra",     l: "Math Vocabulary – Grade 6: Algebra (Match)" },
        { v: "vocab_grade_6_measurement", l: "Math Vocabulary – Grade 6: Measurement (Match)" },
        { v: "vocab_grade_pictures", l: "Vocabulary: Match 3 Pictures (Lesson Words)" },
        { v: "vocab_pick3_words", l: "Vocabulary: 1 Picture, 3 Words", presetOf: "vocab_grade_pictures" },
    ],
};

// ===== DYNAMIC SKILL LIST HELPERS =====
// These derive skill lists from DOMAINS/SKILLS so they auto-update when skills are added

/** Check if a skill ID is a meta/mixed skill (not a direct question generator) */
// Real playable skills that happen to start with 'mixed_' or end with '_all'
const REAL_PLAYABLE_SKILLS = new Set([
    'mixed_add_sub', 'mixed_mult_div', 'mixed_improper_visual', 'mixed_nl_drag',
    'mixed_numbers_intro',
    'coordinate_all',
]);
export function isMixedMetaSkill(v) {
    if (REAL_PLAYABLE_SKILLS.has(v)) return false;

    if (v === 'custom_mixed') return true;
    if (v === 'mixed') return true;
    if (v.startsWith('mixed_')) return true;
    if (v.endsWith('_all')) return true;
    if (v === 'all_domains_mixed' || v === 'counting_all') return true;
    if (v.startsWith('grade_') && v.endsWith('_mixed')) return true;
    return false;
}

/** Get all non-mixed (playable) skill IDs for a category */
export function getSkillsForCategory(categoryId) {
    const skills = SKILLS[categoryId];
    if (!Array.isArray(skills)) return [];
    return skills.filter(s => !isMixedMetaSkill(s.v)).map(s => s.v);
}

/**
 * The pool a category-level mixed skill (`mixed_division`, ...) deals from: the category's
 * playable skills, minus the siblings whose NAMES promise an operation the mixed skill's own name
 * does not. "Mixed Division" drew from "Mixed Multiplication & Division" and "Missing Factors
 * (×/÷)" and so dealt "9 × 8 = ___" (critic, P8): a skill's name is its declaration, so the fix
 * is the pool, not an exemption. Both screen play (generate-question.js) and the legacy print
 * dispatcher (print-generate.js) build their pools here, and ws-content-audit reads it back.
 */
const MIXED_POOL_EXCLUDE = {
    mixed_subtraction: ['mixed_add_sub'],
    // "Mixed Number Sense" is the K-2 review; the chart to 10,000 was appended after it and is
    // not one of the skills it reviews (its pool stays what it was).
    mixed_composing: ['number_chart_fill'],
    mixed_division: ['mixed_mult_div', 'missing_mult_div'],
};
export function getMixedPoolSkills(categoryId, mixedSkillId) {
    const out = getSkillsForCategory(categoryId);
    const drop = MIXED_POOL_EXCLUDE[mixedSkillId];
    // A PRESET (skill-presets.js) is its host with set options; the host is already in the pool,
    // so a preset would only double its host's share of a mixed page.
    const presets = new Set((SKILLS[categoryId] || []).filter(s => s.presetOf).map(s => s.v));
    const kept = presets.size ? out.filter(v => !presets.has(v)) : out;
    return drop ? kept.filter(v => !drop.includes(v)) : kept;
}

/** Get all non-mixed skill IDs for a domain (across all its categories) */
export function getSkillsForDomain(domainId) {
    const domain = DOMAINS[domainId];
    if (!domain) return [];
    const all = [];
    for (const cat of domain.categories) {
        // Skip the domain-level mixed categories (e.g., number_ops_mixed, geo_mixed)
        if (cat.id.endsWith('_mixed') || cat.id === 'all_mixed') continue;
        all.push(...getSkillsForCategory(cat.id));
    }
    return all;
}

/** Get all non-mixed skills for a grade level, returns [{skillId, categoryId}] */
export function getSkillsForGrade(grade) {
    const result = [];
    for (const [categoryId, skills] of Object.entries(SKILLS)) {
        if (!Array.isArray(skills)) continue;
        for (const skill of skills) {
            if (isMixedMetaSkill(skill.v)) continue;
            const g = getSkillGrade(skill.v, categoryId);
            if (String(g) === String(grade)) {
                result.push({ skillId: skill.v, categoryId });
            }
        }
    }
    return result;
}

/** Find which category a skill belongs to (first match) */
export function getCategoryForSkill(skillId) {
    for (const [categoryId, skills] of Object.entries(SKILLS)) {
        if (!Array.isArray(skills)) continue;
        if (skills.some(s => s.v === skillId)) return categoryId;
    }
    return null;
}

/**
 * Resolve scope for _all / domain-level / grade-level mixed skills.
 * Returns array of category IDs, or null if not a recognized scope skill.
 */
export function getMixedSkillScope(skillId) {
    // Grade-level mixed
    if (skillId.startsWith('grade_') && skillId.endsWith('_mixed')) {
        return null; // handled specially via getSkillsForGrade
    }
    // all_domains_mixed
    if (skillId === 'all_domains_mixed') {
        const cats = [];
        for (const domain of Object.values(DOMAINS)) {
            for (const cat of domain.categories) {
                if (!cat.id.endsWith('_mixed') && cat.id !== 'all_mixed') cats.push(cat.id);
            }
        }
        return cats;
    }
    // Domain-level _all skills (found in _mixed categories)
    // Check if skillId_all matches a domain
    for (const [domainId, domain] of Object.entries(DOMAINS)) {
        const mixedCat = domain.categories.find(c => c.id.endsWith('_mixed'));
        if (!mixedCat) continue;
        const mixedSkills = SKILLS[mixedCat.id];
        if (!Array.isArray(mixedSkills)) continue;
        if (!mixedSkills.some(s => s.v === skillId)) continue;

        // This skill is in this domain's mixed category
        const nonMixedCats = domain.categories
            .filter(c => !c.id.endsWith('_mixed') && c.id !== 'all_mixed')
            .map(c => c.id);

        // Known overrides checked first (where name would wrongly match a single category)
        const subsetOverrides = {
            'order_ops_all': ['order_of_operations'],
            'geometry_all': ['shapes_early', 'area_perimeter', 'angles_lines', 'shapes_classify', 'coordinates'],
            'counting_all': nonMixedCats, // Full domain despite name matching 'counting' category
        };
        if (subsetOverrides[skillId]) return subsetOverrides[skillId];

        // Check if it's a single-category _all (name minus _all matches a category)
        const base = skillId.replace(/_all$/, '');
        const matchedCat = nonMixedCats.find(catId => catId === base);
        if (matchedCat) return [matchedCat];

        // Default: covers the full domain
        return nonMixedCats;
    }
    return null;
}

// Positional skill list for a category. Settings codes, MX- codes and compact mixed-mode
// bitfields all store a skill as its INDEX in this list, so the order is frozen: the frozen
// ids come first (a retired id stays as a placeholder so later indices never shift) and any
// newer skills are appended after them.
export function getPositionalSkills(categoryId) {
    const live = Array.isArray(SKILLS[categoryId]) ? SKILLS[categoryId] : [];
    const frozen = FROZEN_CATEGORY_ORDER[categoryId] || [];
    const frozenSet = new Set(frozen);
    const byId = new Map(live.map(s => [s.v, s]));
    return [
        ...frozen.map(id => byId.get(id) || { v: id, l: id, retired: true }),
        ...live.filter(s => !frozenSet.has(s.v))
    ];
}

export const SKILL_CODES = {};
export const CODE_TO_SKILL = {};

// Build skill code mappings automatically
(function buildSkillCodes() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Avoid confusing chars (I,O,0,1)
    let codeIndex = 0;
    const usedCodes = new Set(Object.values(FROZEN_SKILL_CODES));

    // Generate unique 2-char code, skipping every code the frozen table already owns
    function nextCode() {
        let code;
        do {
            const c1 = chars[Math.floor(codeIndex / chars.length) % chars.length];
            const c2 = chars[codeIndex % chars.length];
            codeIndex++;
            code = c1 + c2;
        } while (usedCodes.has(code));
        return code;
    }

    // PASS 0: Frozen codes. Shared links decode through these, so a code never moves when
    // skills are added, reordered or retired. Retired ids keep their code (the label falls
    // back to the id) and are redirected by skill-aliases.js.
    for (const key in FROZEN_SKILL_CODES) {
        const code = FROZEN_SKILL_CODES[key];
        const sep = key.indexOf(':');
        const categoryId = key.slice(0, sep);
        const skillId = key.slice(sep + 1);
        const skill = Array.isArray(SKILLS[categoryId]) ? SKILLS[categoryId].find(s => s.v === skillId) : null;
        SKILL_CODES[key] = code;
        CODE_TO_SKILL[code] = { categoryId, skillId, skillLabel: skill ? skill.l : skillId };
    }

    // PASS 1: Non-mixed skills that are newer than the frozen table
    for (const categoryId in SKILLS) {
        const skills = SKILLS[categoryId];
        if (!Array.isArray(skills)) continue;

        for (const skill of skills) {
            if (skill.v.startsWith('mixed_') || skill.v === 'mixed' || skill.v.endsWith('_all')
                || skill.v === 'custom_mixed' || skill.v === 'all_domains_mixed'
                || skill.v === 'counting_all'
                || (skill.v.startsWith('grade_') && skill.v.endsWith('_mixed'))) continue;

            const key = `${categoryId}:${skill.v}`;
            if (SKILL_CODES[key]) continue;
            const code = nextCode();

            SKILL_CODES[key] = code;
            CODE_TO_SKILL[code] = {
                categoryId: categoryId,
                skillId: skill.v,
                skillLabel: skill.l
            };
        }
    }

    // PASS 2: Mixed/meta skills (new codes appended after existing ones)
    for (const categoryId in SKILLS) {
        const skills = SKILLS[categoryId];
        if (!Array.isArray(skills)) continue;

        for (const skill of skills) {
            // Only process mixed/meta skills in this pass
            if (skill.v === 'custom_mixed') continue; // skip - depends on settings
            const isMetaSkill = skill.v.startsWith('mixed_') || skill.v === 'mixed'
                || skill.v.endsWith('_all') || skill.v === 'all_domains_mixed'
                || skill.v === 'counting_all'
                || (skill.v.startsWith('grade_') && skill.v.endsWith('_mixed'));
            if (!isMetaSkill) continue;

            const key = `${categoryId}:${skill.v}`;
            if (SKILL_CODES[key]) continue;
            const code = nextCode();

            SKILL_CODES[key] = code;
            CODE_TO_SKILL[code] = {
                categoryId: categoryId,
                skillId: skill.v,
                skillLabel: skill.l
            };
        }
    }

    console.log(`Built ${Object.keys(CODE_TO_SKILL).length} skill codes`);
})();

export const SKILL_TIME_CATEGORY = {
    // Quick skills (25s threshold)
    nl_add: "quick", nl_sub: "quick", nl_mult: "quick", nl_div: "quick",
    number_line_add: "quick", number_line_sub: "quick", dot_array_mult: "quick",
    add_facts: "quick", sub_facts: "quick", mult_facts: "quick", div_facts: "quick",
    add: "quick", subtract: "quick", multiply: "quick", divide: "quick",
    add_sub_10s: "quick", add_sub_100s: "quick",
    nearest_10: "quick", nearest_100: "quick", rounding_table: "extended", estimate_sum: "quick", estimate_diff: "quick",
    estimate_sums_diffs: "quick", estimate_products: "quick", estimate_quotient: "quick",
    nearest_10000: "quick", nearest_100000: "quick", nearest_million: "quick",
    round_sort_10: "extended", round_sort_100: "extended",
    round_sort_1000: "extended", round_sort_10000: "extended",
    round_sort_100000: "extended", round_sort_million: "extended",
    round_sort_tenths: "extended", round_sort_hundredths: "extended",
    make_a_ten: "quick", doubles_near_doubles: "quick", compensation: "quick",
    pv_identify: "quick", pv_value: "quick",
    prime_composite: "quick", compare_int: "quick", number_line_int: "quick",
    time_hour: "quick", time_half_hour: "quick", time_quarter: "quick", time_5min: "quick", time_1min: "quick", time_analog_digital: "quick",
    identify_angles: "quick", identify_lines: "quick",
    double: "quick", halve: "quick",
    seq_2: "quick", seq_5: "quick", seq_10: "quick",
    money_count: "quick", bar_graph: "quick", pictograph: "quick", tally_chart: "quick",
    build_bar_graph: "extended", build_pictograph: "extended",
    equiv_coin_sets: "extended", enough_money: "extended", make_change_least_coins: "extended",
    identify: "quick", compare: "quick",
    even_odd: "quick", rounding_visual: "quick", reading_ruler: "quick", reading_ruler_hard: "quick",
    arrays_groups: "quick", compare_decimal: "quick", compare_numbers: "quick",
    // New K-3 skills (quick)
    count_objects: "quick", count_sequence: "quick", compare_groups: "quick",
    compare_objects: "quick", classify_count: "quick", number_bonds: "quick", make_ten: "quick",
    teen_compose: "quick", odd_even: "quick", number_word_form: "quick",
    // MAP gap fills (Phase 6)
    select_even_odd: "quick", select_equiv_frac: "extended",
    balance_addsub: "quick", remainder_interpret: "extended", remainder_contexts: "extended",
    frac_as_div_word: "extended",
    name_2d_shapes: "quick", name_3d_shapes: "quick", shape_positions: "quick",
    shape_name_match_2d: "extended", shape_name_match_3d: "extended",
    partition_shapes: "quick", equal_sign: "quick", add_three: "quick",
    line_plot_g2: "extended", compare_thousandths: "quick", round_thousandths: "quick",
    length_customary: "quick", length_metric: "quick",
    // Phase 5 batch 1: K-2 MAP early-band skills
    add_5_pictures: "quick", sub_5_pictures: "quick",
    heavier_lighter_visual: "quick", pictograph_intro: "quick",
    tens_foundation_visual: "quick", bar_graph_intro: "quick", shape_corners_count: "quick",
    // Phase 5 batch 2: mid-band MAP skills
    chart_to_120: "quick",
    hundreds_chart_fill: "quick", unknown_start_wp: "extended", number_chart_fill: "quick",
    count_edges_faces_vertices: "quick", coord_distance_q1: "quick",
    count_sides_vertices_2d: "quick",
    // Phase 5 batch 3: mid-to-high band MAP skills
    perimeter_intro: "quick",
    unit_conversion_word: "extended",
    box_plot_intro: "quick", histogram_read: "quick",
    ratio_intro: "quick", unit_rate_intro: "extended", double_num_line: "quick",
    // Grade 6 expansion
    equiv_ratios: "quick", ratio_tables: "extended",
    abs_value: "quick", opposite_numbers: "quick", ordering_rationals: "extended",
    combine_like_terms: "extended", distributive_expr: "extended",
    mad: "extended", statistical_question: "quick",
    // Phase 5 batch 4: geometry-heavy MAP skills
    area_distributive_visual: "extended",
    area_triangle: "extended", area_polygon_decompose: "extended",
    coord_polygon: "extended", net_surface_area: "extended",
    net_identify: "extended", cross_section_3d: "extended", compose_from_attributes: "extended",
    // New fraction operations (extended by default)
    add_fractions_like: "quick", sub_fractions_like: "quick",
    add_frac_like_nv: "quick", sub_frac_like_nv: "quick",
    add_frac_unlike_nv: "quick", sub_frac_unlike_nv: "quick",
    add_mixed_like_nv: "quick", sub_mixed_like_nv: "quick",
    add_mixed_unlike_nv: "quick", sub_mixed_unlike_nv: "quick",
    identify_nv: "quick", equiv_frac_nv: "quick", fraction_of_set_nv: "quick", fraction_of_set_hard_nv: "quick",
    write_fraction: "extended", shade_fraction: "extended",
    mult_frac_whole_nv: "quick", decompose_frac_nv: "quick", frac_10_100_nv: "quick",
    mult_frac_frac_nv: "quick", div_unit_frac_nv: "quick", frac_as_div_nv: "quick", mult_scaling_nv: "quick",
    mult_scaling: "quick", frac_10_100: "quick",
    // New OoO, algebra, fraction, conversion skills
    oop_easy: "quick", oop_medium: "quick", oop_hard: "extended",
    multi_ops_no_paren: "extended", nested_complex: "extended",
    compare_expressions: "extended", evaluate_expression_hard: "extended",
    solve_eq_addsub: "quick", solve_eq_multdiv: "quick", solve_eq_twostep: "extended", write_equation: "extended",
    order_least_to_greatest: "extended", order_greatest_to_least: "extended", order_negatives: "extended",
    order_fractions: "extended", order_frac_numline: "quick", benchmark_fractions: "quick",
    compare_frac_lcd: "quick", graph_fractions: "quick", round_fractions: "quick", estimate_frac_ops: "quick",
    order_decimals: "extended", order_fdp: "extended",
    d_to_p: "quick", p_to_d: "quick", percent_visual: "quick", percent_of_number: "quick",
    find_whole_from_pct: "quick",
    place_value_10x: "quick", round_decimals: "quick",
    more_less_10: "quick", more_less_100: "quick",
    // Plain word problems (extended - 50s threshold)
    add_word_problems_plain: "extended", sub_word_problems_plain: "extended",
    mult_word_problems_plain: "extended", div_word_problems_plain: "extended",
    mult_comparison_plain: "extended", tape_diagram_plain: "extended",
    multi_step_word_plain: "extended", frac_word_problems_plain: "extended",
    frac_mult_word_plain: "extended",
    word_problems_mixed: "extended", word_problems_mixed_plain: "extended",
    frac_word_mixed: "extended", frac_word_mixed_plain: "extended",
    algebra_word_mixed: "extended", algebra_word_mixed_plain: "extended",
    // Explicit add/sub by range (computational = quick, word problems = extended)
    add_10_no_regroup: "quick", add_10_regroup: "quick", add_10_mixed: "quick",
    sub_10_no_regroup: "quick", sub_10_regroup: "quick", sub_10_mixed: "quick",
    add_20_no_regroup: "quick", add_20_regroup: "quick", add_20_mixed: "quick",
    sub_20_no_regroup: "quick", sub_20_regroup: "quick", sub_20_mixed: "quick",
    add_50_no_regroup: "quick", add_50_regroup: "quick", add_50_mixed: "quick",
    sub_50_no_regroup: "quick", sub_50_regroup: "quick", sub_50_mixed: "quick",
    add_100_no_regroup: "quick", add_100_regroup: "quick", add_100_mixed: "quick",
    sub_100_no_regroup: "quick", sub_100_regroup: "quick", sub_100_mixed: "quick",
    add_wp_10: "extended", sub_wp_10: "extended", add_wp_10_plain: "extended", sub_wp_10_plain: "extended",
    add_wp_20: "extended", sub_wp_20: "extended", add_wp_20_plain: "extended", sub_wp_20_plain: "extended",
    add_wp_50: "extended", sub_wp_50: "extended", add_wp_50_plain: "extended", sub_wp_50_plain: "extended",
    add_wp_100: "extended", sub_wp_100: "extended", add_wp_100_plain: "extended", sub_wp_100_plain: "extended",
    add_wp_1k: "extended", sub_wp_1k: "extended", add_wp_1k_plain: "extended", sub_wp_1k_plain: "extended",
    add_wp_10k: "extended", sub_wp_10k: "extended", add_wp_10k_plain: "extended", sub_wp_10k_plain: "extended",
    add_wp_100k: "extended", sub_wp_100k: "extended", add_wp_100k_plain: "extended", sub_wp_100k_plain: "extended",
    add_wp_1m: "extended", sub_wp_1m: "extended", add_wp_1m_plain: "extended", sub_wp_1m_plain: "extended",
    // Explicit add/sub by range (1k+) — quick
    add_1k_no_regroup: "quick", add_1k_regroup: "quick", add_1k_mixed: "quick",
    sub_1k_no_regroup: "quick", sub_1k_regroup: "quick", sub_1k_mixed: "quick",
    add_10k_no_regroup: "quick", add_10k_regroup: "quick", add_10k_mixed: "quick",
    sub_10k_no_regroup: "quick", sub_10k_regroup: "quick", sub_10k_mixed: "quick",
    add_100k_no_regroup: "quick", add_100k_regroup: "quick", add_100k_mixed: "quick",
    sub_100k_no_regroup: "quick", sub_100k_regroup: "quick", sub_100k_mixed: "quick",
    add_1m_no_regroup: "quick", add_1m_regroup: "quick", add_1m_mixed: "quick",
    sub_1m_no_regroup: "quick", sub_1m_regroup: "quick", sub_1m_mixed: "quick",
    // Basic operations & arithmetic
    add_decimal: "quick", sub_decimal: "quick", mult_decimal: "quick", div_decimal: "quick",
    add_int: "quick", sub_int: "quick",
    missing_add_sub: "quick", missing_mult_div: "quick",
    // Reusable primitive demos
    cloze_addition: "quick", hotspot_quads: "quick",
    combine: "quick", expand: "quick", value: "quick",
    simplify: "quick", equivalent: "quick", improper_mixed: "quick",
    // Fact families and number families (moderate structure)
    add_sub_fact_family: "quick", mult_div_fact_family: "quick",
    number_families_add: "extended", number_families_add_med: "extended", number_families_add_hard: "extended",
    number_families_mult: "extended", number_families_mult_med: "extended", number_families_mult_hard: "extended",
    number_families_mixed: "extended", number_families_mixed_med: "extended", number_families_mixed_hard: "extended",
    // Fraction operations (visual versions — extended)
    add_frac_unlike: "extended", sub_frac_unlike: "extended",
    add_mixed_like: "extended", sub_mixed_like: "extended",
    add_mixed_unlike: "extended", sub_mixed_unlike: "extended",
    mult_frac_whole: "quick", mult_frac_frac: "quick",
    div_unit_fraction: "quick", frac_as_division: "quick",
    decompose_fractions: "quick", frac_10_100: "quick",
    mult_scaling: "quick",
    mixed_improper_visual: "extended",
    // Fractions identification & visual
    fraction_number_line: "quick", whole_as_fraction: "quick",
    fraction_of_set: "quick", fraction_of_set_hard: "extended",
    equiv_frac_visual: "quick", fraction_bar_ops: "extended",
    // Conversions
    f_to_d: "quick", d_to_f: "quick", f_to_p: "quick", p_to_f: "quick",
    // Word problems — all extended
    add_word_problems: "extended", sub_word_problems: "extended",
    mult_word_problems: "extended", div_word_problems: "extended",
    frac_word_problems: "extended", frac_mult_word: "extended",
    multi_step_word: "extended", mult_comparison: "extended",
    // Geometry & shapes
    area: "extended", perimeter: "extended", area_perimeter: "extended",
    area_unit_squares: "extended", perimeter_grid: "extended",
    composite_shapes: "extended", volume: "extended", volume_composite: "extended",
    classify_triangles: "quick", classify_quads: "quick",
    symmetry: "quick", place_symmetry_lines: "extended", additive_angles: "extended", measure_angles: "quick",
    coordinate_q1: "extended", coordinate_all: "extended", coordinate_graph: "extended",
    geo_reflect: "extended", geo_rotate: "extended", geo_translate: "extended",
    compose_shapes: "quick", shape_attributes: "quick",
    shape_pattern: "quick", number_pattern: "quick",
    // Compose-fraction-tiles & compose-shape-blocks widget skills (drag interactions → extended)
    compose_whole: "extended", compose_target_frac: "extended",
    compose_hexagon: "extended", compose_rect_from_squares: "extended",
    // Measurement
    time_match_clock: "quick",
    order_clocks_analog_asc: "extended", order_clocks_analog_desc: "extended",
    order_clocks_digital_asc: "extended", order_clocks_digital_desc: "extended",
    elapsed_30min: "extended", elapsed_hour: "extended", elapsed_15min: "extended",
    elapsed_mixed: "extended", elapsed_find_duration: "extended",
    elapsed_visual_easy: "extended", elapsed_visual_medium: "extended", elapsed_visual_hard: "extended",
    // P10 appends
    clock_parts: "quick", time_fives_ring: "quick", time_sense: "quick", elapsed_find_start: "extended",
    coin_value: "quick", money_notation: "quick", money_change: "extended", money_compare: "quick",
    money: "quick", temperature: "quick", capacity: "quick",
    unit_conversions: "extended", mass_volume_liquid: "quick",
    estimate_length: "quick", measure_nonstandard: "quick", order_objects_length: "quick",
    // Data & statistics
    line_plot: "extended", line_plot_fractions: "extended", pie_chart: "extended",
    mean: "extended", median: "extended", mode: "quick", range: "quick",
    probability_basic: "extended",
    // Number theory
    factors_identify: "quick", multiples: "quick",
    factor_tchart_easy: "extended", factor_tchart_medium: "extended", factor_tchart_hard: "extended",
    factor_links_easy: "extended", factor_links_medium: "extended", factor_links_hard: "extended",
    gcf_easy: "extended", gcf_hard: "extended", lcm: "extended", divisibility_sort: "extended", common_lists: "extended",
    square_and_cube_numbers: "extended",
    nearest_1000: "quick",
    // Algebra
    evaluate_expression: "quick", write_expression: "extended", inequalities: "quick",
    solve_unknown: "quick",
    build_expr_addsub: "extended", build_expr_multdiv: "extended",
    function_table_easy: "extended", function_table_hard: "extended",
    tape_diagram: "extended",
    pattern_relationship: "extended",
    count_by_fill: "quick", skip_count_line: "quick", skip_count_grid: "quick",
    place_value_disks: "quick",
    // Build-a-number with disks needs more time (drag interactions × 3+)
    pv_disks_build: "extended",
    // Drag digits into PV table — multi-drag interaction
    pv_digit_drag: "extended",
    // Multiple-choice word-name match — needs reading comprehension time
    number_word_names: "extended",
    // PDF gap-fill drag-build manipulatives — multi-drag → extended
    ten_frame_build: "extended", ten_frame_build_teen: "extended",
    base10_build: "extended", base10_regroup: "extended", base10_build_hundreds: "extended",
    // Grid-fill counting/sequencing skills (multi-blank → extended thinking time)
    number_seq_fill: "extended", count_by_step_up: "extended",
    count_by_step_down: "extended", count_by_powers_of_10: "extended",
    // Counting & composing
    comparison_word: "quick",
    // Long division
    long_div_2digit: "extended",
    // Box method division (per-digit guided division)
    box_division_easy: "extended", box_division_hard: "extended",
    // Area models
    area_model_mult: "extended", area_model_mult_hard: "extended",
    area_model_div_2by1: "extended", area_model_div_3by1: "extended",
    // Mult properties & remainders
    mult_properties: "quick", div_remainders: "quick",
    mult_chart: "quick",
    mult_chart_easy: "extended", mult_chart_medium: "extended", mult_chart_hard: "extended",
    // OoO extras
    two_ops_no_paren: "quick", three_ops_no_paren: "quick",
    paren_simple: "quick", paren_multi: "extended",
    exponents_simple: "quick",
    // Meta / mixed skills — extended (50s)
    mixed: "extended", mixed_add_sub: "extended", mixed_addition: "extended",
    mixed_subtraction: "extended", mixed_multiplication: "extended", mixed_division: "extended",
    mixed_mult_div: "extended", mixed_integers: "extended",
    mixed_counting: "extended", mixed_comparing: "extended", mixed_composing: "extended",
    mixed_fractions: "extended", mixed_fraction_ops: "extended", mixed_decimals: "extended",
    mixed_conversions: "extended",
    mixed_shapes_early: "extended", mixed_area_perimeter: "extended",
    mixed_angles_lines: "extended", mixed_shapes: "extended", mixed_coordinates: "extended",
    mixed_measurement: "extended", mixed_time: "extended",
    mixed_graphs: "extended", mixed_data_analysis: "extended", mixed_probability: "extended",
    mixed_patterns: "extended", mixed_algebra: "extended", mixed_order_ops: "extended",
    mixed_placevalue: "extended", mixed_number_sense: "extended", mixed_number_theory: "extended",
    algebra_all: "extended", algebraic_all: "extended", all_domains_mixed: "extended",
    conversions_all: "extended", counting_all: "extended", custom_mixed: "extended",
    data_stats_all: "extended", decimals_all: "extended", fdp_all: "extended",
    fractions_all: "extended", geo_meas_all: "extended", geometry_all: "extended",
    grade_k_mixed: "extended", grade_1_mixed: "extended", grade_2_mixed: "extended",
    grade_3_mixed: "extended", grade_4_mixed: "extended", grade_5_mixed: "extended",
    grade_6_mixed: "extended",
    measurement_all: "extended", number_sense_all: "extended", number_theory_all: "extended",
    operations_all: "extended", order_ops_all: "extended", patterns_all: "extended",
    placevalue_all: "extended",
    // Drag-onto-number-line family (nl-drag widget — multi-marker drag is extended thinking)
    fraction_nl_drag: "extended", decimal_nl_drag: "extended",
    mixed_nl_drag: "extended", integer_nl_drag: "extended",
    mixed_numbers_intro: "extended",
    // Math Vocabulary (matching takes thought, not pure recall)
    vocab_grade_K: "extended", vocab_grade_1: "extended", vocab_grade_2: "extended",
    vocab_grade_3: "extended", vocab_grade_4: "extended", vocab_grade_5: "extended",
    vocab_grade_6: "extended",
    // Math Vocabulary (per-grade × per-domain variants)
    vocab_grade_K_operations: "extended", vocab_grade_K_counting: "extended",
    vocab_grade_K_geometry: "extended", vocab_grade_K_data: "extended",
    vocab_grade_K_algebra: "extended", vocab_grade_K_measurement: "extended",
    vocab_grade_1_operations: "extended", vocab_grade_1_counting: "extended",
    vocab_grade_1_geometry: "extended", vocab_grade_1_data: "extended",
    vocab_grade_1_algebra: "extended", vocab_grade_1_measurement: "extended",
    vocab_grade_2_operations: "extended", vocab_grade_2_counting: "extended",
    vocab_grade_2_fractions: "extended", vocab_grade_2_geometry: "extended",
    vocab_grade_2_data: "extended", vocab_grade_2_algebra: "extended",
    vocab_grade_2_measurement: "extended",
    vocab_grade_3_operations: "extended", vocab_grade_3_fractions: "extended",
    vocab_grade_3_geometry: "extended", vocab_grade_3_data: "extended",
    vocab_grade_3_algebra: "extended", vocab_grade_3_measurement: "extended",
    vocab_grade_4_operations: "extended", vocab_grade_4_fractions: "extended",
    vocab_grade_4_geometry: "extended", vocab_grade_4_data: "extended",
    vocab_grade_4_algebra: "extended", vocab_grade_4_measurement: "extended",
    vocab_grade_5_operations: "extended", vocab_grade_5_fractions: "extended",
    vocab_grade_5_geometry: "extended", vocab_grade_5_data: "extended",
    vocab_grade_5_algebra: "extended", vocab_grade_5_measurement: "extended",
    vocab_grade_6_operations: "extended", vocab_grade_6_fractions: "extended",
    vocab_grade_6_geometry: "extended", vocab_grade_6_data: "extended",
    vocab_grade_6_algebra: "extended", vocab_grade_6_measurement: "extended",
    vocab_grade_pictures: "standard",
    // Everything else defaults to "extended" (50s threshold)
};

// ========== PRINT SIZE CATEGORIES ==========
// Maps each skill ID to a print layout size. Used by the auto-layout engine
// to determine columns and spacing per problem type.
// compact=3col, standard=2col, medium=2col, wide=1col, spacious=1col+work
export const SKILL_PRINT_SIZE = {
    // === COMPACT (3 cols): one-line pure arithmetic facts, simple identification ===
    // Rules: ONLY for pure arithmetic with no visuals, one-line answers
    add_facts: "compact", sub_facts: "compact", mult_facts: "compact", div_facts: "compact",
    div_facts_long: "compact",
    mult_facts_15: "compact", div_facts_15: "compact",
    multiply_three_numbers: "standard",
    add: "compact", subtract: "compact", multiply: "compact", divide: "compact",
    compare: "compact", compare_int: "compact", compare_decimal: "compact",
    odd_even: "compact", prime_composite: "compact",
    identify_angles: "compact", identify_lines: "compact",
    double: "compact", halve: "compact", make_ten: "compact", add_three: "compact",
    equal_sign: "compact",
    more_less_10: "medium", more_less_100: "medium",
    count_objects: "compact", count_sequence: "compact",
    compare_groups: "compact", compare_objects: "compact",
    nearest_10: "medium", nearest_100: "medium", nearest_1000: "medium",
    nearest_10000: "medium", nearest_100000: "medium", nearest_million: "medium",
    round_sort_10: "wide", round_sort_100: "wide", round_sort_1000: "wide",
    round_sort_10000: "wide", round_sort_100000: "wide", round_sort_million: "wide",
    round_sort_tenths: "wide", round_sort_hundredths: "wide",
    rounding_table: "medium",
    unit_form: "standard", between_tens: "compact", place_on_number_line: "wide",
    round_nl_thousands: "wide", round_nl_ten_thousands: "wide", round_nl_hundred_thousands: "wide",
    identify: "compact",
    value: "compact",
    add_sub_10s: "compact", add_sub_100s: "compact",
    classify_count: "compact",

    // === STANDARD (2 cols): column math, short computations, moderate content ===
    // Rules: Most skills land here - 2-3 lines of content, fraction ops, sequences, etc.
    number_bonds: "standard", teen_compose: "standard", number_word_form: "standard",
    comparison_word: "standard",
    time_hour: "standard", time_half_hour: "standard", time_quarter: "standard",
    time_5min: "standard", time_1min: "standard", time_analog_digital: "standard",
    time_match_clock: "standard",
    order_clocks_analog_asc: "wide", order_clocks_analog_desc: "wide",
    order_clocks_digital_asc: "wide", order_clocks_digital_desc: "wide",
    money_count: "standard", money: "standard",
    equiv_coin_sets: "medium", enough_money: "medium", make_change_least_coins: "medium",
    seq_2: "standard", seq_5: "standard", seq_10: "standard",
    count_by_fill: "standard",
    place_value_10x: "standard", round_decimals: "standard",
    frac_10_100: "standard", mult_scaling: "standard",
    simplify: "standard", equivalent: "standard",
    whole_as_fraction: "standard",
    temperature: "standard", capacity: "standard",
    probability_basic: "standard",
    range: "standard", mode: "standard", median: "standard", mean: "standard",
    number_pattern: "standard",
    missing_add_sub: "standard", missing_mult_div: "standard",
    // Reusable primitive demos
    cloze_addition: "medium", hotspot_quads: "medium",
    estimate_sum: "standard", estimate_diff: "standard",
    estimate_sums_diffs: "standard", estimate_products: "standard", estimate_quotient: "standard",
    make_a_ten: "medium", doubles_near_doubles: "medium", compensation: "medium",
    expand: "medium", combine: "medium",
    add_int: "standard", sub_int: "standard", number_line_int: "standard",
    solve_unknown: "standard", evaluate_expression: "standard",
    write_expression: "standard", inequalities: "standard",
    build_expr_addsub: "wide", build_expr_multdiv: "wide",
    improper_mixed: "standard",
    add_fractions_like: "medium", sub_fractions_like: "medium",
    add_mixed_like: "medium", sub_mixed_like: "medium",
    add_frac_unlike: "medium", sub_frac_unlike: "medium",
    add_mixed_unlike: "medium", sub_mixed_unlike: "medium",
    add_frac_like_nv: "medium", sub_frac_like_nv: "medium",
    add_frac_unlike_nv: "medium", sub_frac_unlike_nv: "medium",
    add_mixed_like_nv: "medium", sub_mixed_like_nv: "medium",
    add_mixed_unlike_nv: "medium", sub_mixed_unlike_nv: "medium",
    identify_nv: "medium", equiv_frac_nv: "medium", fraction_of_set_nv: "medium", fraction_of_set_hard_nv: "medium",
    write_fraction: "medium", shade_fraction: "medium",
    mult_frac_whole_nv: "medium", decompose_frac_nv: "medium", frac_10_100_nv: "medium",
    mult_frac_frac_nv: "medium", div_unit_frac_nv: "medium", frac_as_div_nv: "medium", mult_scaling_nv: "medium",
    mult_frac_whole: "standard", mult_frac_frac: "standard",
    div_unit_fraction: "standard", frac_as_division: "standard",
    decompose_fractions: "standard",
    add_decimal: "standard", sub_decimal: "standard",
    mult_decimal: "standard", div_decimal: "standard",
    f_to_d: "standard", d_to_f: "standard", f_to_p: "standard", p_to_f: "standard",
    d_to_p: "compact", p_to_d: "compact",
    percent_of_number: "standard", find_whole_from_pct: "standard",
    benchmark_fractions: "standard", round_fractions: "standard", estimate_frac_ops: "standard",
    compare_frac_lcd: "medium",
    factors_identify: "medium", multiples: "standard",
    gcf_easy: "standard", gcf_hard: "standard", lcm: "standard", common_lists: "wide",
    long_div_2digit: "standard",
    box_division_easy: "wide", box_division_hard: "wide",
    // Explicit add/sub by range (column format = standard 2-col)
    add_10_no_regroup: "standard", add_10_regroup: "standard", add_10_mixed: "standard",
    sub_10_no_regroup: "standard", sub_10_regroup: "standard", sub_10_mixed: "standard",
    add_20_no_regroup: "standard", add_20_regroup: "standard", add_20_mixed: "standard",
    sub_20_no_regroup: "standard", sub_20_regroup: "standard", sub_20_mixed: "standard",
    add_50_no_regroup: "standard", add_50_regroup: "standard", add_50_mixed: "standard",
    sub_50_no_regroup: "standard", sub_50_regroup: "standard", sub_50_mixed: "standard",
    add_100_no_regroup: "standard", add_100_regroup: "standard", add_100_mixed: "standard",
    sub_100_no_regroup: "standard", sub_100_regroup: "standard", sub_100_mixed: "standard",
    sub_2d_1d: "standard",
    add_1k_no_regroup: "standard", add_1k_regroup: "standard", add_1k_mixed: "standard",
    sub_1k_no_regroup: "standard", sub_1k_regroup: "standard", sub_1k_mixed: "standard",
    add_10k_no_regroup: "standard", add_10k_regroup: "standard", add_10k_mixed: "standard",
    sub_10k_no_regroup: "standard", sub_10k_regroup: "standard", sub_10k_mixed: "standard",
    add_100k_no_regroup: "standard", add_100k_regroup: "standard", add_100k_mixed: "standard",
    sub_100k_no_regroup: "standard", sub_100k_regroup: "standard", sub_100k_mixed: "standard",
    add_1m_no_regroup: "standard", add_1m_regroup: "standard", add_1m_mixed: "standard",
    sub_1m_no_regroup: "standard", sub_1m_regroup: "standard", sub_1m_mixed: "standard",
    two_ops_no_paren: "medium", three_ops_no_paren: "medium", multi_ops_no_paren: "medium",
    paren_simple: "medium", paren_multi: "medium", nested_complex: "medium",
    exponents_simple: "medium", compare_expressions: "medium",
    // New OoO — medium for 2-column layout with workspace
    oop_easy: "medium", oop_medium: "medium", oop_hard: "medium",
    // Evaluate expressions hard — medium for 2-column
    evaluate_expression_hard: "medium",
    // New algebra — spacious for showing solving steps
    solve_eq_addsub: "spacious", solve_eq_multdiv: "spacious",
    solve_eq_twostep: "spacious", write_equation: "spacious",
    measure_angles: "standard",
    elapsed_30min: "standard", elapsed_hour: "standard",
    elapsed_15min: "standard", elapsed_mixed: "standard",
    elapsed_find_duration: "standard",
    // P10 appends (the kit cell is what prints; these keep the legacy path whole)
    clock_parts: "medium", time_fives_ring: "medium", time_sense: "standard", elapsed_find_start: "wide",
    coin_value: "wide", money_notation: "medium", money_change: "standard", money_compare: "wide",
    mixed_improper_visual: "medium",
    unit_conversions: "standard",

    // === MEDIUM (2 cols): moderate visuals, arrays, fraction circles, clocks ===
    // Rules: SVG/diagram visuals that are moderate size but don't need full width
    fraction_of_set: "medium", fraction_of_set_hard: "medium",
    equiv_frac_visual: "medium", fraction_bar_ops: "medium", fraction_number_line: "medium",
    arrays_groups: "medium",
    skip_count_line: "medium", skip_count_grid: "medium",
    rounding_visual: "wide", place_value_disks: "wide", pv_disks_build: "wide",
    pv_digit_drag: "wide", number_word_names: "medium",
    // PDF gap-fill drag-build manipulatives
    ten_frame_build: "wide", ten_frame_build_teen: "wide",
    base10_build: "wide", base10_regroup: "wide", base10_build_hundreds: "wide",
    reading_ruler: "medium", reading_ruler_hard: "medium",
    area_model_mult: "medium", area_model_mult_hard: "medium",
    area_model_div_2by1: "medium", area_model_div_3by1: "medium",
    add_sub_fact_family: "wide", mult_div_fact_family: "wide",
    number_families_add: "wide", number_families_add_med: "wide", number_families_add_hard: "wide",
    number_families_mult: "wide", number_families_mult_med: "wide", number_families_mult_hard: "wide",
    number_families_mixed: "wide", number_families_mixed_med: "wide", number_families_mixed_hard: "wide",
    nl_add: "medium", nl_sub: "medium", nl_mult: "medium", nl_div: "medium",
    number_line_add: "medium", number_line_sub: "medium", dot_array_mult: "medium",
    elapsed_visual_easy: "medium", elapsed_visual_medium: "medium", elapsed_visual_hard: "medium",
    name_2d_shapes: "medium", name_3d_shapes: "medium",
    shape_name_match_2d: "wide", shape_name_match_3d: "wide",
    partition_shapes: "medium", compose_shapes: "medium",
    line_plot_g2: "wide", compare_thousandths: "compact", round_thousandths: "standard",
    length_customary: "standard", length_metric: "standard",
    // Phase 5 batch 1
    add_5_pictures: "medium", sub_5_pictures: "medium",
    heavier_lighter_visual: "compact", pictograph_intro: "medium",
    tens_foundation_visual: "medium", bar_graph_intro: "wide", shape_corners_count: "medium",
    // Phase 5 batch 2: mid-band MAP skills
    chart_to_120: "medium",
    hundreds_chart_fill: "medium", unknown_start_wp: "spacious", number_chart_fill: "medium",
    count_edges_faces_vertices: "medium", coord_distance_q1: "wide",
    count_sides_vertices_2d: "medium",
    // Phase 5 batch 3: mid-to-high band MAP skills
    perimeter_intro: "medium",
    unit_conversion_word: "spacious",
    box_plot_intro: "wide", histogram_read: "wide",
    ratio_intro: "standard", unit_rate_intro: "standard", double_num_line: "wide",
    // Grade 6 expansion
    equiv_ratios: "standard", ratio_tables: "wide",
    abs_value: "compact", opposite_numbers: "compact", ordering_rationals: "wide",
    combine_like_terms: "standard", distributive_expr: "standard",
    mad: "standard", statistical_question: "standard",
    // Phase 5 batch 4: geometry-heavy MAP skills
    area_distributive_visual: "medium",
    area_triangle: "medium", area_polygon_decompose: "wide",
    coord_polygon: "wide", net_surface_area: "wide",
    net_identify: "wide", cross_section_3d: "wide", compose_from_attributes: "wide",
    mult_properties: "medium", div_remainders: "medium",
    mult_chart: "medium",
    mult_chart_easy: "wide", mult_chart_medium: "wide", mult_chart_hard: "wide",
    // 2026-09-25: one full-width row each (the kit draws them; this is the legacy fallback)
    count_by_tables: "wide", number_patterns_rule: "wide",
    divisibility_sort: "medium", square_and_cube_numbers: "medium",
    factor_tchart_easy: "medium", factor_tchart_medium: "medium", factor_tchart_hard: "medium",
    factor_links_easy: "medium", factor_links_medium: "medium", factor_links_hard: "medium",
    shape_pattern: "medium",
    classify_triangles: "medium", classify_quads: "medium",
    additive_angles: "medium", symmetry: "medium", place_symmetry_lines: "medium",
    shape_positions: "medium",
    estimate_length: "medium", mass_volume_liquid: "medium",
    shape_attributes: "medium",
    measure_nonstandard: "medium", order_objects_length: "medium",
    line_plot_fractions: "medium",
    // MAP gap fills (Phase 6)
    select_even_odd: "medium", select_equiv_frac: "medium",
    balance_addsub: "standard", remainder_interpret: "spacious", remainder_contexts: "spacious",
    frac_as_div_word: "spacious",
    // New fraction/conversion visual skills
    order_fractions: "medium", order_frac_numline: "wide", graph_fractions: "medium",
    percent_visual: "medium", order_fdp: "medium", order_decimals: "standard",
    // New dedicated ordering skills (interactive, full-width)
    order_least_to_greatest: "wide", order_greatest_to_least: "wide", order_negatives: "wide",

    // === WIDE (1 col): large SVGs, graphs, coordinate grids, function tables ===
    // Rules: Full-width visuals - graphs, coordinate planes, composite geometry
    bar_graph: "wide", pictograph: "wide", line_plot: "wide",
    build_bar_graph: "wide", build_pictograph: "wide",
    tally_chart: "wide", pie_chart: "wide",
    coordinate_q1: "wide", coordinate_all: "wide", coordinate_graph: "wide",
    geo_reflect: "wide", geo_rotate: "wide", geo_translate: "wide",
    perimeter: "wide", area: "wide", area_perimeter: "wide",
    composite_shapes: "wide",
    area_unit_squares: "wide", perimeter_grid: "wide",
    volume: "wide", volume_composite: "wide",
    function_table_easy: "wide", function_table_hard: "wide",
    tape_diagram: "wide",
    pattern_relationship: "wide",
    // Grid-fill counting/sequencing skills (multi-row grids → wide layout)
    number_seq_fill: "wide", count_by_step_up: "wide",
    count_by_step_down: "wide", count_by_powers_of_10: "wide",
    // Drag-onto-number-line family (nl-drag widget — full-width number line)
    fraction_nl_drag: "wide", decimal_nl_drag: "wide",
    mixed_nl_drag: "wide", integer_nl_drag: "wide",
    mixed_numbers_intro: "wide",
    // Compose-fraction-tiles & compose-shape-blocks widget skills (full-width drag stages)
    compose_whole: "wide", compose_target_frac: "wide",
    compose_hexagon: "wide", compose_rect_from_squares: "wide",

    // === SPACIOUS (1 col + work space): word problems only ===
    add_word_problems: "spacious", sub_word_problems: "spacious",
    mult_word_problems: "spacious", div_word_problems: "spacious",
    frac_word_problems: "spacious", frac_mult_word: "spacious",
    multi_step_word: "spacious", mult_comparison: "spacious",
    add_word_problems_plain: "spacious", sub_word_problems_plain: "spacious",
    mult_word_problems_plain: "spacious", div_word_problems_plain: "spacious",
    mult_comparison_plain: "spacious", tape_diagram_plain: "spacious",
    multi_step_word_plain: "spacious", frac_word_problems_plain: "spacious",
    frac_mult_word_plain: "spacious",
    word_problems_mixed: "spacious", word_problems_mixed_plain: "spacious",
    frac_word_mixed: "spacious", frac_word_mixed_plain: "spacious",
    algebra_word_mixed: "spacious", algebra_word_mixed_plain: "spacious",
    // Explicit add/sub word problems by range
    add_wp_10: "spacious", sub_wp_10: "spacious", add_wp_10_plain: "spacious", sub_wp_10_plain: "spacious",
    add_wp_20: "spacious", sub_wp_20: "spacious", add_wp_20_plain: "spacious", sub_wp_20_plain: "spacious",
    add_wp_50: "spacious", sub_wp_50: "spacious", add_wp_50_plain: "spacious", sub_wp_50_plain: "spacious",
    add_wp_100: "spacious", sub_wp_100: "spacious", add_wp_100_plain: "spacious", sub_wp_100_plain: "spacious",
    add_wp_1k: "spacious", sub_wp_1k: "spacious", add_wp_1k_plain: "spacious", sub_wp_1k_plain: "spacious",
    add_wp_10k: "spacious", sub_wp_10k: "spacious", add_wp_10k_plain: "spacious", sub_wp_10k_plain: "spacious",
    add_wp_100k: "spacious", sub_wp_100k: "spacious", add_wp_100k_plain: "spacious", sub_wp_100k_plain: "spacious",
    add_wp_1m: "spacious", sub_wp_1m: "spacious", add_wp_1m_plain: "spacious", sub_wp_1m_plain: "spacious",

    // === APPENDED 2026-09-20 (owner ruling R1) — the new operations ladder steps ===
    // Sized against operations-facts-v2 §21 (density) and PRINT_SIZE_COLUMNS above
    // (compact 3 cols, standard 2, medium 2, wide 1, spacious 1). A cell that §21 caps at
    // 4 items a page is never `compact`.
    //
    // WHAT THIS TABLE CAN AND CANNOT SAY. An entry sets the COLUMN COUNT only. There is no
    // field here — nor anywhere else in the print pipeline today — for §21's *teaching cap*
    // ("declare 4 a page" for a judge cell or a long algorithm). Where a comment below names a
    // per-page cap it is recording the requirement, NOT satisfying it: choosing `medium` gets
    // the cell two columns, and the layout engine will still fill the page. The cap needs its
    // own mechanism (PEDAGOGY_STANDARD §2.2 / P-LC-10); until it exists, treat every cap noted
    // below as OUTSTANDING.
    which_sign: "compact",                  // a ? b = c on one line, one written sign
    mult_zeros: "compact",                  // 3 × 100, 4 × 30 — one-line facts, no visual
    add_column_multi: "standard",           // §21 3-/4-addend column: 6 at S and M, 4 at L
    add_missing_digit: "standard",          // the AC-9 column cell with one dashed digit box
    sub_across_zeros: "standard",           // the SC column cell plus the wide regroup box
    sub_missing_digit: "standard",
    mult_placeholder_zero: "standard",      // the second partial-product row only, no SVG
    mult_missing_digit: "standard",
    fact_family_sort: "standard",           // three numbers, Yes / No boxes, a rule box
    missing_factor_or_addend: "standard",   // __ + 7 = 12 / __ × 7 = 28 plus one check box
    sub_check_by_adding: "medium",          // §21 judge cell: finished work + boxes + work space
    div_check_by_multiplying: "medium",     // §21 judge cell, long algorithm — declares 4 a page
    remainder_too_big: "medium",            // §21 judge cell
    div_zero_in_quotient: "medium",         // §21 long division 3÷1: the cap binds at 4 a page
    div_fix_estimate: "medium",             // bracket + estimate box + a crossed-out attempt
    share_into_groups: "medium",            // counters with rings — a visual in half a page
    div_equation_parts: "medium",           // equation + labelled frame + picture
    repeated_add_to_mult: "medium",         // two frames in one row, with the groups picture
    equal_or_unequal_groups: "medium",      // groups picture plus the two check boxes

    // === META / MIXED skills (category selectors — standard fallback) ===
    algebra_all: "standard", algebraic_all: "standard", all_domains_mixed: "standard",
    conversions_all: "standard", counting_all: "standard", custom_mixed: "standard",
    data_stats_all: "standard", decimals_all: "standard", fdp_all: "standard",
    fractions_all: "standard", geo_meas_all: "standard", geometry_all: "standard",
    grade_1_mixed: "standard", grade_2_mixed: "standard", grade_3_mixed: "standard",
    grade_4_mixed: "standard", grade_5_mixed: "standard", grade_6_mixed: "standard",
    grade_k_mixed: "standard", measurement_all: "standard",
    mixed: "standard", mixed_add_sub: "standard", mixed_addition: "standard",
    mixed_algebra: "standard", mixed_angles_lines: "standard", mixed_area_perimeter: "standard",
    mixed_comparing: "standard", mixed_composing: "standard", mixed_conversions: "standard",
    mixed_coordinates: "standard", mixed_counting: "standard", mixed_data_analysis: "standard",
    mixed_decimals: "standard", mixed_division: "standard", mixed_fraction_ops: "standard",
    mixed_fractions: "standard", mixed_graphs: "standard", mixed_integers: "standard",
    mixed_measurement: "standard", mixed_mult_div: "standard", mixed_multiplication: "standard",
    mixed_number_sense: "standard", mixed_number_theory: "standard", mixed_order_ops: "standard",
    mixed_patterns: "standard", mixed_placevalue: "standard", mixed_probability: "standard",
    mixed_shapes: "standard", mixed_shapes_early: "standard", mixed_subtraction: "standard",
    mixed_time: "standard", number_sense_all: "standard", number_theory_all: "standard",
    operations_all: "standard", order_ops_all: "standard", patterns_all: "standard",
    placevalue_all: "standard",

    // === Math Vocabulary (matching widget; full-width column layout) ===
    vocab_grade_K: "wide", vocab_grade_1: "wide", vocab_grade_2: "wide",
    vocab_grade_3: "wide", vocab_grade_4: "wide", vocab_grade_5: "wide",
    vocab_grade_6: "wide",
    // Math Vocabulary (per-grade × per-domain variants — same wide layout)
    vocab_grade_K_operations: "wide", vocab_grade_K_counting: "wide",
    vocab_grade_K_geometry: "wide", vocab_grade_K_data: "wide",
    vocab_grade_K_algebra: "wide", vocab_grade_K_measurement: "wide",
    vocab_grade_1_operations: "wide", vocab_grade_1_counting: "wide",
    vocab_grade_1_geometry: "wide", vocab_grade_1_data: "wide",
    vocab_grade_1_algebra: "wide", vocab_grade_1_measurement: "wide",
    vocab_grade_2_operations: "wide", vocab_grade_2_counting: "wide",
    vocab_grade_2_fractions: "wide", vocab_grade_2_geometry: "wide",
    vocab_grade_2_data: "wide", vocab_grade_2_algebra: "wide",
    vocab_grade_2_measurement: "wide",
    vocab_grade_3_operations: "wide", vocab_grade_3_fractions: "wide",
    vocab_grade_3_geometry: "wide", vocab_grade_3_data: "wide",
    vocab_grade_3_algebra: "wide", vocab_grade_3_measurement: "wide",
    vocab_grade_4_operations: "wide", vocab_grade_4_fractions: "wide",
    vocab_grade_4_geometry: "wide", vocab_grade_4_data: "wide",
    vocab_grade_4_algebra: "wide", vocab_grade_4_measurement: "wide",
    vocab_grade_5_operations: "wide", vocab_grade_5_fractions: "wide",
    vocab_grade_5_geometry: "wide", vocab_grade_5_data: "wide",
    vocab_grade_5_algebra: "wide", vocab_grade_5_measurement: "wide",
    vocab_grade_6_operations: "wide", vocab_grade_6_fractions: "wide",
    vocab_grade_6_geometry: "wide", vocab_grade_6_data: "wide",
    vocab_grade_6_algebra: "wide", vocab_grade_6_measurement: "wide",
    notice_patterns: "medium",
    growing_shape_patterns: "wide",
    vocab_grade_pictures: "wide",
};

// PRESET skills (skill-presets.js, SKILLS entries carrying `presetOf`) inherit their host's print
// size and time category: they ARE the host with set option values, so they print the host's cell.
for (const list of Object.values(SKILLS)) {
    for (const s of list) {
        if (!s.presetOf) continue;
        if (SKILL_PRINT_SIZE[s.v] === undefined && SKILL_PRINT_SIZE[s.presetOf] !== undefined) SKILL_PRINT_SIZE[s.v] = SKILL_PRINT_SIZE[s.presetOf];
        if (SKILL_TIME_CATEGORY[s.v] === undefined && SKILL_TIME_CATEGORY[s.presetOf] !== undefined) SKILL_TIME_CATEGORY[s.v] = SKILL_TIME_CATEGORY[s.presetOf];
    }
}

// Fallback: map printFormat → size when skillId isn't in SKILL_PRINT_SIZE
export const PRINT_FORMAT_SIZE = {
    'add-facts-horizontal': 'compact', 'add-facts-vertical': 'compact',
    'sub-facts-horizontal': 'compact', 'sub-facts-vertical': 'compact',
    'mult-facts-horizontal': 'compact', 'mult-facts-vertical': 'compact',
    'div-facts-horizontal': 'compact', 'div-facts-vertical': 'compact',
    'div-facts-fraction': 'compact', 'div-facts-long': 'compact',
    'basic-add': 'compact', 'basic-sub': 'compact',
    'basic-mult': 'compact', 'basic-div': 'compact',
    'column-add': 'standard', 'column-sub': 'standard', 'column-mult': 'standard',
    'long-division': 'standard', 'order-of-ops': 'medium', 'compare-expressions': 'medium',
    'missing-number': 'standard', 'missing-factor': 'standard',
    'estimation-sum': 'standard', 'estimation-diff': 'standard', 'estimation-prod': 'standard',
    'estimation-quotient': 'standard', 'estimation-compatible': 'standard', 'estimation-frontend': 'standard',
    'area-model-mult': 'medium', 'area-model-mult-hard': 'medium', 'area-model-div': 'medium',
    'fraction-shade': 'medium', 'fraction-identify': 'medium',
    'fraction-strip': 'medium', 'fraction-pie': 'medium',
    'fraction-compare': 'medium', 'fraction-equiv': 'medium',
    'write-fraction': 'medium', 'shade-fraction': 'medium',
    'fraction-numberline': 'medium',
    'fraction-of-set': 'medium', 'fraction-of-set-hard': 'medium',
    'equiv-frac-visual': 'medium',
    'arrays-groups': 'medium', 'mult-properties': 'medium',
    'div-remainders': 'medium',
    'skip-count-line': 'medium', 'skip-count-grid': 'medium',
    'rounding-visual': 'medium', 'rounding-table': 'medium', 'place-value-disks': 'medium',
    'pv-disks-build': 'wide', 'pv-cell': 'medium',
    'pv-digit-drag': 'wide', 'number-word-names': 'medium',
    'ten-frame-build': 'wide', 'base10-build': 'wide',
    'reading-ruler': 'medium', 'reading-ruler-hard': 'medium',
    'elapsed-visual': 'medium',
    'tape-diagram': 'wide', 'multi-step-word': 'wide',
    'line-plot-fractions': 'medium', 'function-table-easy': 'wide', 'function-table-hard': 'wide',
    'coordinate-graph': 'wide', 'bar-chart': 'wide',
    'word-problem': 'spacious',
    'word-add': 'spacious', 'word-sub': 'spacious',
    'word-mult': 'spacious', 'word-div': 'spacious',
    'fraction-word': 'spacious',
    'word-plain': 'spacious',
    // New print format fallbacks
    'algebra-twostep': 'spacious', 'algebra-write-eq': 'spacious', 'algebra-solve': 'spacious',
    'fraction-order': 'medium', 'fraction-numline-order': 'wide', 'fraction-benchmark': 'standard',
    'fraction-compare-lcd': 'medium', 'fraction-round': 'standard', 'fraction-estimate': 'standard',
    'percent-grid': 'medium', 'percent-of': 'standard', 'percent-find-whole': 'standard',
    'fdp-order': 'medium', 'decimal-order': 'standard',
    // Visual scaffold skill formats (2-column)
    'number-line-visual': 'medium', 'dot-array-visual': 'medium',
    'fraction-bar-visual': 'medium', 'geometry-grid': 'medium',
    'missing-operator': 'compact', 'missing-number': 'compact', 'missing-factor': 'compact',
    // Estimation & mental math strategy formats
    'estimation-sums-diffs': 'standard', 'estimation-products': 'standard',
    'make-a-ten': 'medium', 'doubles': 'medium', 'compensation': 'medium',
    // MAP-mode widgets (Phase 4 P0)
    'multi-select': 'wide',
    'ten-frame': 'medium',
    'dnd-generic': 'wide',
    'drag-fill': 'medium',
    'hot-spot': 'wide',
    'numpad-input': 'standard',
    'build-expr': 'wide',
    'number-line-extended': 'wide',
    // Phase 6 P1 widgets
    'clock-set': 'medium',
    // Phase 5 batch 1
    'add-5-pictures': 'medium', 'sub-5-pictures': 'medium',
    'heavier-lighter': 'compact', 'pictograph-intro': 'medium',
    'tens-foundation': 'medium', 'bar-graph-intro': 'wide', 'shape-corners': 'medium',
    // Phase 5 batch 2: mid-band MAP skills
    'hundreds-chart-fill': 'medium', 'unknown-start-wp': 'spacious',
    'count-efv': 'medium', 'coord-distance': 'wide',
    // Phase 5 batch 3: mid-to-high band MAP skills
    'perimeter-intro': 'medium',
    'unit-conversion-word': 'spacious',
    'box-plot-intro': 'wide', 'histogram-read': 'wide',
    'ratio-intro': 'standard', 'unit-rate-intro': 'standard', 'double-num-line': 'wide',
    // Coord input (X/Y boxes with pre-rendered parens+comma)
    'coord-input': 'wide',
    // factors_identify fill-in-the-blanks (vertical pair list)
    'factor-pairs': 'medium',
    // Reusable primitive demos
    'inline-cloze': 'medium',
    'image-hotspot': 'medium',
};

export const PRINT_SIZE_COLUMNS = {
    compact: 3,
    standard: 2,
    medium: 2,
    wide: 1,
    spacious: 1
};

export function getSkillPrintSize(skillId, printFormat) {
    return SKILL_PRINT_SIZE[skillId] || PRINT_FORMAT_SIZE[printFormat] || 'standard';
}

// ===== CALCULATOR-ENABLED SKILLS =====
// Skills in this Set automatically show the floating calculator button (#calcBtn)
// during gameplay. Currently used for skills where multi-step arithmetic
// (e.g. composite-volume decomposition) makes mental math impractical
// and the focus is on the conceptual approach, not raw computation.
// Add a skill ID here to enable the calculator for that skill.
// (Per-question opt-in is also supported via `q.calculatorAllowed = true` in
//  the generator — see gen-algebraic.js for examples.)
// Skills that auto-show the floating calculator widget. The bar is set
// intentionally high: the calculator should appear ONLY where the focus
// is on the conceptual approach (volume of a composite shape, surface
// area of a net, mean/median of a 6-value list, etc.) and the raw
// arithmetic would otherwise dominate. Pure fact-fluency skills
// (mult_facts, div_facts, add_facts) are deliberately excluded.
export const CALCULATOR_SKILLS = new Set([
    // Geometry — multi-step area/volume/surface where the arithmetic is
    // the LEAST interesting part of the problem.
    'volume',                  // l × w × h with potentially big sides
    'volume_composite',        // sum of multiple prisms
    'composite_shapes',        // L/T/U area = sum of rects
    'net_surface_area',        // sum of 6 face areas
    'area_perimeter',          // dual answers, easy to slip on arithmetic
    'mixed_area_perimeter',
    'area_polygon_decompose',  // sum of decomposed pieces
    'area_triangle',           // (b × h) / 2 with non-trivial sides
    'coord_polygon',           // perimeter from coord distances

    // Data & Statistics — sum-then-divide / sort-then-find chains.
    'mean',                    // sum of n values, divide by n
    'median',                  // sort, average middle two when even
    'box_plot_intro',          // median + IQR + range computations
    'line_plot_fractions',     // sum of fraction values

    // Order of Operations — multi-step PEMDAS chains where the focus is on
    // operation order, not raw arithmetic. Calculator removes the busywork.
    'order_of_operations',

    // Number Theory — multi-step factor / multiple computations.
    'gcf_hard',                // 2-3 digit GCF
    'lcm',                     // can produce 3-4 digit LCMs

    // Long / multi-digit arithmetic where the calculator is a CHECK tool.
    'long_div_2digit',         // 2-digit divisors
    'area_model_div_3by1',     // 3÷1 long division
    'area_model_mult_hard',    // 2×2 / 2×3 partial products

    // Decimal operations — error-prone alignment and place value.
    'mult_decimal',
    'div_decimal',

    // Multi-step word problems — the math is in the modeling, not the
    // arithmetic.
    'multi_step_word',
    'multi_step_word_plain',
    'tape_diagram',
    'word_problems_mixed',
    'word_problems_mixed_plain',

    // Unit conversion word problems — chained × and ÷.
    'unit_conversion_word',

    // Order of operations — calc on for ALL OoO skills (per user spec).
    'oop_easy',
    'oop_medium',
    'oop_hard',
    'paren_simple',
    'paren_multi',
    'nested_complex',
    'multi_ops_no_paren',
    'two_ops_no_paren',
    'three_ops_no_paren',

    // Algebraic evaluation / expression building — multi-step with substitution.
    'evaluate_expression',
    'evaluate_expression_hard',
    'solve_eq_addsub',
    'solve_eq_multdiv',
    'solve_eq_twostep',

    // Mixed estimation — verify after rounding.
    'estimate_products',
    'estimate_quotient',

    // Remainder-context word problems — long-division arithmetic.
    'remainder_contexts',
    'remainder_interpret',
    'div_word_problems',
    'div_word_problems_plain',

    // Money word problems with multi-coin / change calculations.
    'make_change_least_coins',

    // Mixed-unit conversions (yards/feet/inches with fractions).
    'mixed_unit_conversion',
]);

// ===== FULL SKILL LABELS (auto-built from SKILLS) =====
// Used by print system for full-length skill labels instead of abbreviations
export const SKILL_FULL_LABELS = {};
/** A skill's print label: its `l` without the "(Visual)" / "(No Visuals)" suffix and the leading emoji. SKILL_FULL_LABELS is keyed
 *  by skill id ALONE (a later category's id wins), so a caller that knows the category cleans that skill's own `l` with this. */
export function cleanSkillLabel(l) {
    return String(l || '')
        .replace(/\s*\(Visual\)\s*$/i, '')
        .replace(/\s*\(No Visuals?\)\s*$/i, '')
        .replace(/^[🟢🟡🟠🔴🎲🔢🥧📐📊🔤📏🔀🎯🔬🧮📍📈⬜🔷½]+\s*/, '');
}
(function buildFullLabels() {
    for (const [categoryId, skills] of Object.entries(SKILLS)) {
        if (!Array.isArray(skills)) continue;
        for (const skill of skills) {
            // Clean up: strip "(Visual)" and "(No Visuals)" suffixes for cleaner print labels
            SKILL_FULL_LABELS[skill.v] = cleanSkillLabel(skill.l);
        }
    }
})();

// ===== MIXED SKILL COUNT HELPER =====
/** Get the count of individual skills contained in a mixed/meta skill */
export function getMixedSkillCount(skillId) {
    if (!isMixedMetaSkill(skillId)) return 0;

    // Grade-level mixed: grade_k_mixed, grade_1_mixed, etc.
    if (skillId.startsWith('grade_') && skillId.endsWith('_mixed')) {
        const gradePart = skillId.replace('grade_', '').replace('_mixed', '');
        const grade = gradePart === 'k' ? 'K' : gradePart;
        return getSkillsForGrade(grade).length;
    }

    // all_domains_mixed
    if (skillId === 'all_domains_mixed') {
        let count = 0;
        for (const domainId of Object.keys(DOMAINS)) {
            count += getSkillsForDomain(domainId).length;
        }
        return count;
    }

    // custom_mixed — can't compute a fixed count
    if (skillId === 'custom_mixed') return 0;

    // Single-category mixed_ skills (e.g., mixed_patterns → patterns category)
    if (skillId.startsWith('mixed_')) {
        const base = skillId.replace('mixed_', '');
        const catSkills = getMixedPoolSkills(base, skillId);
        if (catSkills.length > 0) return catSkills.length;
    }

    // Domain-level _all skills — use getMixedSkillScope to find categories
    const scope = getMixedSkillScope(skillId);
    if (scope) {
        let count = 0;
        for (const catId of scope) {
            count += getSkillsForCategory(catId).length;
        }
        return count;
    }

    return 0;
}

// ============================================================================
// MAP Test Practice Mode — RIT bands, domain map, and lookup helpers
// ============================================================================

// RIT band → list of skill IDs eligible for that band (K-2 pool).
// Some IDs reference future skills not yet in SKILLS; getMapSkillsForBands filters those out.
//
// REBALANCE (2026-04-25): Each skill appears in EXACTLY ONE band — its
// natural "first-introduction" RIT band per NWEA Learning Continuum and
// the project's MAP reference docs. No skill is duplicated across bands
// of the same pool. The selector in map-engine.js handles cross-band
// content by combining bands the student has selected and qualified for.
export const RIT_BAND_SKILLS_K2 = {
    // Early K — recognize, count, compare with images
    '141-150': ['count_objects','count_sequence','compare_groups','compare_objects','classify_count',
                'add_5_pictures','sub_5_pictures',
                'name_2d_shapes','name_3d_shapes','shape_positions',
                'heavier_lighter_visual','pictograph_intro',
                'number_seq_fill',
                'ten_frame_build',
                'vocab_grade_K',
                'vocab_grade_K_operations','vocab_grade_K_counting','vocab_grade_K_geometry',
                'vocab_grade_K_data','vocab_grade_K_algebra','vocab_grade_K_measurement'],

    // Late K — small computation, fewer/more, fourths, base-ten foundation
    '151-160': ['number_bonds','make_ten',
                'add_10_no_regroup','sub_10_no_regroup','add_10_mixed','sub_10_mixed',
                'teen_compose','more_less_10','tens_foundation_visual',
                'measure_nonstandard','bar_graph_intro',
                'partition_shapes','shape_corners_count','compose_shapes','count_sides_vertices_2d',
                'order_least_to_greatest','order_greatest_to_least',
                'ten_frame_build_teen','base10_build',
                'vocab_grade_K','vocab_grade_1',
                'vocab_grade_K_operations','vocab_grade_K_counting','vocab_grade_K_geometry',
                'vocab_grade_K_data','vocab_grade_K_algebra','vocab_grade_K_measurement',
                'vocab_grade_1_operations','vocab_grade_1_counting','vocab_grade_1_geometry',
                'vocab_grade_1_data','vocab_grade_1_algebra','vocab_grade_1_measurement'],

    // Grade 1 / Grade 2 fall — facts within 20, no-regroup 2-digit, hour/half-hour
    '161-170': ['add_facts','sub_facts','add_20_mixed','sub_20_mixed','missing_add_sub','equal_sign',
                'add_sub_fact_family','number_families_add','add_three',
                'add_50_no_regroup','sub_50_no_regroup','add_100_no_regroup','sub_100_no_regroup',
                'more_less_100','seq_5','seq_10','hundreds_chart_fill',
                'time_hour','time_half_hour','money_count','perimeter_intro',
                'order_clocks_analog_asc','order_clocks_analog_desc',
                'shape_attributes','shape_name_match_3d',
                'pv_disks_build',
                'count_by_step_up','count_by_step_down',
                'compose_hexagon',
                'vocab_grade_1','vocab_grade_2',
                'vocab_grade_1_operations','vocab_grade_1_counting','vocab_grade_1_geometry',
                'vocab_grade_1_data','vocab_grade_1_algebra','vocab_grade_1_measurement',
                'vocab_grade_2_operations','vocab_grade_2_counting','vocab_grade_2_fractions',
                'vocab_grade_2_geometry','vocab_grade_2_data','vocab_grade_2_algebra',
                'vocab_grade_2_measurement'],

    // Grade 2 — regroup within 100, rounding intro, coin collections, 5-min clocks, 3-D edges
    '171-180': ['add_wp_20','sub_wp_20','add_wp_20_plain','sub_wp_20_plain',
                'add_100_regroup','sub_100_regroup','add_100_mixed','sub_100_mixed',
                'nearest_10','compare','unknown_start_wp',
                'estimate_sum','estimate_diff',
                'number_families_add_med',
                'time_5min','time_quarter','money','reading_ruler',
                'order_clocks_digital_asc','order_clocks_digital_desc',
                'count_edges_faces_vertices',
                'base10_regroup',
                'compose_rect_from_squares',
                'equiv_coin_sets',
                'cloze_addition',
                'vocab_grade_2',
                'vocab_grade_2_operations','vocab_grade_2_counting','vocab_grade_2_fractions',
                'vocab_grade_2_geometry','vocab_grade_2_data','vocab_grade_2_algebra',
                'vocab_grade_2_measurement'],

    // Grade 2 end / Grade 3 start — multiplication intro, 3-digit PV, unit fractions, area on grid
    '181-190': ['mult_facts','multiply','arrays_groups','mult_div_fact_family','number_families_mult',
                'nearest_100','round_sort_10',
                'expand','combine',
                'identify','write_fraction','shade_fraction','fraction_of_set','equiv_frac_visual',
                'area_unit_squares','perimeter_grid','line_plot','elapsed_30min',
                'bar_graph','pictograph','tally_chart',
                'build_pictograph',
                'classify_quads','identify_angles','shape_name_match_2d',
                'time_analog_digital','time_match_clock','symmetry',
                'count_by_powers_of_10','select_even_odd','skip_count_grid',
                'base10_build_hundreds',
                'enough_money',
                'hotspot_quads',
                'mult_chart_easy',
                'vocab_grade_3',
                'vocab_grade_3_operations','vocab_grade_3_fractions','vocab_grade_3_geometry',
                'vocab_grade_3_data','vocab_grade_3_algebra','vocab_grade_3_measurement'],

    // Grade 3 — formal × meaning, 2-step, fractions on number line, time to minute
    '191-200': ['mult_chart','nl_mult','mult_word_problems_plain','multi_step_word_plain',
                'number_pattern','time_1min','perimeter',
                'fraction_number_line','compare',
                'fraction_nl_drag',
                'classify_triangles','identify_lines',
                'order_decimals','order_fractions',
                'prime_composite','factors_identify','balance_addsub',
                'round_sort_100','add_1k_mixed','estimate_sums_diffs','sub_1k_mixed',
                'compose_whole',
                'build_bar_graph',
                'compose_from_attributes',
                'build_expr_addsub',
                'make_change_least_coins',
                'mult_chart_easy','mult_chart_medium',
                'vocab_grade_3','vocab_grade_4',
                'vocab_grade_3_operations','vocab_grade_3_fractions','vocab_grade_3_geometry',
                'vocab_grade_3_data','vocab_grade_3_algebra','vocab_grade_3_measurement',
                'vocab_grade_4_operations','vocab_grade_4_fractions','vocab_grade_4_geometry',
                'vocab_grade_4_data','vocab_grade_4_algebra','vocab_grade_4_measurement'],

    // Grade 3 end / Grade 4 — division, equivalent fractions, area/perimeter, decimals intro
    '201-210': ['div_facts','divide','missing_mult_div','number_families_mult_med',
                'order_frac_numline','equivalent','simplify',
                'area_perimeter','composite_shapes','area_distributive_visual','area_model_mult',
                'unit_conversions','unit_conversion_word',
                'function_table_easy','add_decimal',
                'mult_chart_medium','mult_chart_hard',
                'vocab_grade_4','vocab_grade_5',
                'vocab_grade_4_operations','vocab_grade_4_fractions','vocab_grade_4_geometry',
                'vocab_grade_4_data','vocab_grade_4_algebra','vocab_grade_4_measurement',
                'vocab_grade_5_operations','vocab_grade_5_fractions','vocab_grade_5_geometry',
                'vocab_grade_5_data','vocab_grade_5_algebra','vocab_grade_5_measurement'],

    // Grade 4 end / Grade 5 ceiling for K-2 pool — large fractions, mean/median, angle measure
    '211-220': ['add_fractions_like','sub_fractions_like',
                'area_model_mult_hard','number_families_mult_hard',
                'measure_angles','mean','median',
                'gcf_easy','sub_decimal',
                'mult_chart_hard',
                'vocab_grade_5','vocab_grade_6',
                'vocab_grade_5_operations','vocab_grade_5_fractions','vocab_grade_5_geometry',
                'vocab_grade_5_data','vocab_grade_5_algebra','vocab_grade_5_measurement',
                'vocab_grade_6_operations','vocab_grade_6_fractions','vocab_grade_6_geometry',
                'vocab_grade_6_data','vocab_grade_6_algebra','vocab_grade_6_measurement'],
};

// 3-5 pool — extends down into K-2 ceiling for the shared-floor bands.
// Lower bands (141-150 → 191-200) mirror the K-2 pool so below-grade-level
// 3-5 students can still get appropriate practice content. Upper bands
// (201-210, 211-220) extend the K-2 array with additional 3-5-only skills.
// 221-230 and 231+ are 3-5-only.
//
// REBALANCE (2026-04-25): Within each band, every skill ID appears exactly
// once. A skill MAY appear in both pools at the SAME band (when 3-5 simply
// reuses the K-2 array) — that is intentional and not a duplication. A
// skill is NEVER spread across two different bands of the same pool.
export const RIT_BAND_SKILLS_35 = {
    '141-150': RIT_BAND_SKILLS_K2['141-150'],
    '151-160': RIT_BAND_SKILLS_K2['151-160'],
    '161-170': RIT_BAND_SKILLS_K2['161-170'],
    '171-180': RIT_BAND_SKILLS_K2['171-180'],
    '181-190': RIT_BAND_SKILLS_K2['181-190'],
    '191-200': RIT_BAND_SKILLS_K2['191-200'],
    // Grade 4 — number theory, place-value to 10k, estimation, decimals,
    // line-plot fractions, basic stats. Extends the K-2 floor.
    '201-210': [
        ...RIT_BAND_SKILLS_K2['201-210'],
        'multiples','factor_tchart_easy',
        'nearest_1000','nearest_10000','round_sort_1000',
        'estimate_products','estimate_quotient',
        'f_to_d','compare_decimal',
        'place_symmetry_lines','line_plot_fractions',
        'mode','range','select_equiv_frac',
        'decimal_nl_drag',
        'compose_target_frac',
        'pv_digit_drag','number_word_names',
        'remainder_contexts',
        'build_expr_multdiv',
    ],
    // Grade 5 — order of ops, coordinate Q1, decimal ops, unlike-denom
    // fractions, volume, place value 10x, large rounding. Extends K-2 ceiling.
    '211-220': [
        ...RIT_BAND_SKILLS_K2['211-220'],
        'oop_easy','oop_medium','paren_simple','paren_multi','pattern_relationship',
        'coordinate_q1','coordinate_graph',
        'place_value_10x','mult_decimal','long_div_2digit',
        'add_frac_unlike','sub_frac_unlike','add_mixed_unlike','sub_mixed_unlike',
        'frac_as_division','mult_frac_frac','div_unit_fraction','mult_scaling','improper_mixed',
        'volume','volume_composite','box_plot_intro',
        'coord_distance_q1',
        'geo_reflect','geo_rotate','geo_translate',
        'nearest_100000','round_sort_10000','round_sort_tenths',
        'remainder_interpret',
        'place_value_disks',
        'mixed_nl_drag',
        'frac_as_div_word',
        'net_identify',
    ],
    // Grade 5 end / Grade 6 — algebra, integers, ratios, advanced geometry
    '221-230': ['exponents_simple','solve_eq_addsub','solve_eq_multdiv','solve_eq_twostep',
                'evaluate_expression_hard','inequalities','function_table_hard',
                'div_decimal','gcf_hard','lcm',
                'compare_int','add_int','sub_int','integer_nl_drag','tape_diagram',
                'ratio_intro','unit_rate_intro','double_num_line',
                'area_triangle','area_polygon_decompose',
                'histogram_read','probability_basic',
                'coord_polygon','net_surface_area','coordinate_all',
                'cross_section_3d',
                'nearest_million','round_sort_100000','round_sort_million','round_sort_hundredths',
                'order_negatives',
                'vocab_grade_6',
                'vocab_grade_6_operations','vocab_grade_6_fractions','vocab_grade_6_geometry',
                'vocab_grade_6_data','vocab_grade_6_algebra','vocab_grade_6_measurement'],
    // Top of K-5 pool — middle-school content (advanced order of ops levels)
    '231+': ['nested_complex','multi_ops_no_paren','three_ops_no_paren'],
};

// MAP domain code → list of MathQuest categories.
export const MAP_DOMAIN_CATEGORIES = {
    OA: ['addition','subtraction','multiplication','division','number_ops_mixed',
         'patterns','algebra','order_of_operations'],
    NO: ['counting','comparing','composing','placevalue','number_sense','number_theory',
         'fractions','fraction_operations','decimals','conversions','integers'],
    MD: ['measurement','area_perimeter','graphs','data_analysis','probability'],
    G:  ['shapes_early','angles_lines','shapes_classify','coordinates'],
};

// Band midpoint (RIT) used by the adaptive engine.
export const MAP_BAND_MIDPOINTS = {
    '141-150': 145,
    '151-160': 155,
    '161-170': 165,
    '171-180': 175,
    '181-190': 185,
    '191-200': 195,
    '201-210': 205,
    '211-220': 215,
    '221-230': 225,
    '231+': 235,
    '< 150': 145,
};

// Reverse-lookup MAP domain for a skill via its category.
export function getMapDomain(skillId) {
    const cat = getCategoryForSkill(skillId);
    if (!cat) return null;
    for (const [d, cats] of Object.entries(MAP_DOMAIN_CATEGORIES)) {
        if (cats.includes(cat)) return d;
    }
    return null;
}

// Union of skill IDs across selected bands, filtered to skills that actually exist.
export function getMapSkillsForBands(bands, tier) {
    if (tier === 'mixed') {
        const a = getMapSkillsForBands(bands, 'k2');
        const b = getMapSkillsForBands(bands, '35');
        const seen = new Set();
        return [...a, ...b].filter(id => seen.has(id) ? false : (seen.add(id), true));
    }
    const pool = tier === 'k2' ? RIT_BAND_SKILLS_K2
               : tier === '35' ? RIT_BAND_SKILLS_35
               : null;
    if (!pool || !Array.isArray(bands)) return [];
    const seen = new Set();
    const out = [];
    for (const band of bands) {
        const ids = pool[band];
        if (!ids) continue;
        for (const id of ids) {
            if (seen.has(id)) continue;
            seen.add(id);
            if (getCategoryForSkill(id)) out.push(id);
        }
    }
    return out;
}

// Calculator availability per skill — true means the calculator button shows.
// Default is FALSE for any skill not listed (no calc on basic facts / drills).
export const SKILL_ALLOWS_CALCULATOR = {
    // Word problems benefit from a calculator
    'add_word_problems': true, 'sub_word_problems': true,
    'mult_word_problems': true, 'div_word_problems': true,
    'multi_step_word': true, 'mult_comparison': true,
    'frac_word_problems': true, 'pct_word_problems': true,
    // Multi-step skills
    'order_of_operations': true, 'oop': true,
    'volume': true, 'volume_composite': true,
    'area_perimeter': true, 'composite_area': true,
    'unit_conversions': true,
    // Decimals + percent — long arithmetic
    'add_decimal': true, 'sub_decimal': true,
    'mult_decimal': true, 'div_decimal': true,
    'percent_of_number': true, 'pct_increase_decrease': true,
    // Statistics — heavy arithmetic
    'mean': true, 'median': true, 'range': true, 'mad': true,
    // Multi-digit operations beyond facts
    'long_div_2digit': true, 'long_div': true,
    'mult_2digit': true, 'mult_3digit': true,
};

export function skillAllowsCalculator(skillId) {
    return !!SKILL_ALLOWS_CALCULATOR[skillId];
}
