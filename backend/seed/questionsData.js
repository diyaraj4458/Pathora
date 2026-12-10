/**
 * 28 balanced assessment questions across all 10 interest & working-style categories.
 * Includes single-choice, multiple-choice, Likert scale, and scenario-based formats.
 * Questions measure underlying traits rather than directly naming target careers.
 */

const likertOptions = (traitMapFn) => [
  { label: 'Strongly Agree', value: 'strongly_agree', traitWeights: traitMapFn(5) },
  { label: 'Agree', value: 'agree', traitWeights: traitMapFn(3) },
  { label: 'Neutral', value: 'neutral', traitWeights: traitMapFn(1) },
  { label: 'Disagree', value: 'disagree', traitWeights: traitMapFn(-1) },
  { label: 'Strongly Disagree', value: 'strongly_disagree', traitWeights: traitMapFn(-2) },
];

export const QUESTIONS_SEED_DATA = [
  // 1. Subject Interests (3)
  {
    order: 1,
    category: 'Subject Interests',
    questionType: 'multiple',
    maxSelections: 3,
    questionText: 'Which school topics genuinely spark your curiosity even outside exams?',
    helperText: 'Select up to 3 topics you enjoy exploring.',
    options: [
      { label: 'Patterns, puzzles, and mathematical logic', value: 'math_logic', traitWeights: { analytical: 4, technical: 2, research: 2 } },
      { label: 'How living organisms, health, and ecosystems work', value: 'life_science', traitWeights: { scientific: 4, research: 2, social: 1 } },
      { label: 'Physical forces, electricity, and how devices operate', value: 'physical_tech', traitWeights: { scientific: 3, technical: 3, practical: 3 } },
      { label: 'Society, history, governance, and current affairs', value: 'society_civics', traitWeights: { research: 3, communication: 3, social: 2 } },
      { label: 'Money, markets, budgeting, and how businesses run', value: 'commerce_econ', traitWeights: { business: 4, analytical: 2, leadership: 1 } },
      { label: 'Drawing, visual storytelling, music, or media design', value: 'arts_design', traitWeights: { creative: 5, communication: 2 } },
    ],
  },
  {
    order: 2,
    category: 'Subject Interests',
    questionType: 'single',
    maxSelections: 1,
    questionText: 'What do you enjoy most when studying Science or Social Science?',
    helperText: 'Choose the aspect that feels most engaging to you.',
    options: [
      { label: 'Understanding deep theories and asking "why" things happen', value: 'theories_why', traitWeights: { research: 4, scientific: 3, analytical: 3 } },
      { label: 'Doing hands-on experiments, fieldwork, or building models', value: 'experiments_models', traitWeights: { practical: 5, scientific: 3 } },
      { label: 'Discovering how ideas affect real people and communities', value: 'people_impact', traitWeights: { social: 4, communication: 3, research: 2 } },
      { label: 'Using tools, charts, or technology to test ideas', value: 'tools_charts', traitWeights: { technical: 4, analytical: 3 } },
    ],
  },
  {
    order: 3,
    category: 'Subject Interests',
    questionType: 'likert',
    maxSelections: 1,
    questionText: 'I enjoy reading articles, essays, or stories and expressing my own ideas in writing.',
    helperText: 'Rate how strongly this describes you.',
    options: likertOptions((s) => ({ communication: s, creative: Math.round(s * 0.5), research: Math.round(s * 0.5) })),
  },

  // 2. Preferred Activities (3)
  {
    order: 4,
    category: 'Preferred Activities',
    questionType: 'single',
    maxSelections: 1,
    questionText: 'If you had a free weekend to try one workshop, which would you pick?',
    helperText: 'Pick the activity you would enjoy spending hours doing.',
    options: [
      { label: 'Solving logic challenges or building a simple app or gadget', value: 'logic_gadget', traitWeights: { technical: 4, analytical: 3, practical: 2 } },
      { label: 'Designing posters, short animations, or reimagining an app screen', value: 'design_animation', traitWeights: { creative: 5, communication: 2, technical: 1 } },
      { label: 'Conducting a mini science or nature investigation outdoors', value: 'science_nature', traitWeights: { scientific: 4, research: 3, practical: 2 } },
      { label: 'Volunteering to mentor juniors or organize a community drive', value: 'volunteer_mentor', traitWeights: { social: 5, leadership: 3, communication: 2 } },
      { label: 'Planning a mini pop-up stall, budget, and promotion strategy', value: 'popup_stall', traitWeights: { business: 4, leadership: 3, communication: 2 } },
    ],
  },
  {
    order: 5,
    category: 'Preferred Activities',
    questionType: 'multiple',
    maxSelections: 2,
    questionText: 'During a school festival or annual event, which two roles sound most fun?',
    helperText: 'Select up to 2 roles.',
    options: [
      { label: 'Managing the budget, sponsors, and ticket planning', value: 'event_budget', traitWeights: { business: 4, analytical: 2, leadership: 2 } },
      { label: 'Handling stage anchoring, interviews, or newsletter coverage', value: 'event_media', traitWeights: { communication: 5, creative: 2 } },
      { label: 'Designing the stage backdrop, posters, or digital invites', value: 'event_design', traitWeights: { creative: 5, practical: 2 } },
      { label: 'Setting up sound, lighting, or technical equipment', value: 'event_tech', traitWeights: { technical: 4, practical: 4 } },
      { label: 'Coordinating volunteers and welcoming guests', value: 'event_hospitality', traitWeights: { social: 4, leadership: 3, communication: 2 } },
    ],
  },
  {
    order: 6,
    category: 'Preferred Activities',
    questionType: 'single',
    maxSelections: 1,
    questionText: 'When learning a brand-new skill, how do you prefer to start?',
    helperText: 'Select your natural learning style.',
    options: [
      { label: 'By taking something apart or trying it directly with my hands', value: 'hands_on_start', traitWeights: { practical: 5, technical: 2 } },
      { label: 'By reading deeply and understanding the principles first', value: 'read_principles', traitWeights: { research: 4, analytical: 3, scientific: 2 } },
      { label: 'By experimenting freely and sketching creative variations', value: 'sketch_experiment', traitWeights: { creative: 5, communication: 1 } },
      { label: 'By discussing it with friends or learning in a group', value: 'group_discuss', traitWeights: { social: 4, communication: 3, leadership: 1 } },
    ],
  },

  // 3. Problem-Solving Preferences (3)
  {
    order: 7,
    category: 'Problem-Solving Preferences',
    questionType: 'single',
    maxSelections: 1,
    questionText: 'Which type of challenge excites you the most?',
    helperText: 'Choose the puzzle you find most rewarding.',
    options: [
      { label: 'Finding a clean logical or data-driven answer', value: 'logical_data', traitWeights: { analytical: 5, technical: 3 } },
      { label: 'Understanding why a natural or biological system behaves a certain way', value: 'natural_system', traitWeights: { scientific: 5, research: 3 } },
      { label: 'Designing an original visual or user-friendly solution', value: 'original_design', traitWeights: { creative: 5, practical: 2 } },
      { label: 'Helping people resolve a conflict or feel supported', value: 'human_support', traitWeights: { social: 5, communication: 3 } },
      { label: 'Improving how a team, budget, or organization runs', value: 'org_efficiency', traitWeights: { business: 4, leadership: 4 } },
    ],
  },
  {
    order: 8,
    category: 'Problem-Solving Preferences',
    questionType: 'scenario',
    maxSelections: 1,
    questionText: 'Scenario: Your school notices heavy traffic and crowding near the gate every morning. What is your first instinct to help?',
    helperText: 'Pick the approach closest to how you naturally think.',
    options: [
      { label: 'Count arrival times by bus, cycle, and car to spot bottlenecks', value: 'count_data', traitWeights: { analytical: 5, research: 2, technical: 2 } },
      { label: 'Sketch clearer signboards, color-coded lanes, and visual maps', value: 'visual_signage', traitWeights: { creative: 4, communication: 3, practical: 2 } },
      { label: 'Talk with students, parents, and guards to understand their needs', value: 'interview_people', traitWeights: { social: 4, communication: 4 } },
      { label: 'Organize student volunteers and propose a staggered schedule', value: 'organize_team', traitWeights: { leadership: 5, business: 2, practical: 2 } },
    ],
  },
  {
    order: 9,
    category: 'Problem-Solving Preferences',
    questionType: 'likert',
    maxSelections: 1,
    questionText: 'I enjoy problems that do not have a single textbook answer and require balancing trade-offs.',
    helperText: 'Rate how strongly this applies to you.',
    options: likertOptions((s) => ({ research: Math.round(s * 0.7), creative: Math.round(s * 0.6), business: Math.round(s * 0.5), leadership: Math.round(s * 0.4) })),
  },

  // 4. Creativity & Imagination (3)
  {
    order: 10,
    category: 'Creativity & Imagination',
    questionType: 'likert',
    maxSelections: 1,
    questionText: 'I notice details in colors, layouts, videos, or spaces and often imagine how I would design them differently.',
    helperText: 'Rate your agreement.',
    options: likertOptions((s) => ({ creative: s, practical: Math.round(s * 0.4) })),
  },
  {
    order: 11,
    category: 'Creativity & Imagination',
    questionType: 'single',
    maxSelections: 1,
    questionText: 'If you had to explain a complex topic like climate change to younger students, what format would you create?',
    helperText: 'Select the format that excites you most.',
    options: [
      { label: 'An illustrated comic, animated short, or infographic', value: 'comic_animation', traitWeights: { creative: 5, communication: 3 } },
      { label: 'An interactive quiz app or visual data dashboard', value: 'interactive_app', traitWeights: { technical: 4, analytical: 3, creative: 3 } },
      { label: 'A hands-on science model showing greenhouse gases or solar power', value: 'science_model', traitWeights: { practical: 4, scientific: 4 } },
      { label: 'A lively discussion, role-play, or storytelling session', value: 'discussion_story', traitWeights: { communication: 5, social: 4 } },
    ],
  },
  {
    order: 12,
    category: 'Creativity & Imagination',
    questionType: 'multiple',
    maxSelections: 2,
    questionText: 'Which creative outlets feel most natural to you?',
    helperText: 'Select up to 2 options.',
    options: [
      { label: 'Drawing, sketching, or crafting physical objects', value: 'drawing_craft', traitWeights: { creative: 4, practical: 3 } },
      { label: 'Photography, video editing, or visual storytelling', value: 'photo_video', traitWeights: { creative: 4, communication: 3, technical: 1 } },
      { label: 'Writing stories, scripts, debates, or articles', value: 'writing_scripts', traitWeights: { communication: 5, creative: 3 } },
      { label: 'Brainstorming fresh product or business ideas', value: 'product_ideas', traitWeights: { business: 4, creative: 3, leadership: 2 } },
      { label: 'Designing clever ways to automate or organize tasks', value: 'smart_systems', traitWeights: { technical: 4, analytical: 3 } },
    ],
  },

  // 5. Analytical Thinking (3)
  {
    order: 13,
    category: 'Analytical Thinking',
    questionType: 'likert',
    maxSelections: 1,
    questionText: 'I enjoy working with numbers, graphs, or structured logical rules to spot mistakes or trends.',
    helperText: 'Rate how much you enjoy quantitative or logical tasks.',
    options: likertOptions((s) => ({ analytical: s, technical: Math.round(s * 0.4), business: Math.round(s * 0.4) })),
  },
  {
    order: 14,
    category: 'Analytical Thinking',
    questionType: 'scenario',
    maxSelections: 1,
    questionText: 'Scenario: You read a viral social media claim about a new health drink or gadget. What do you do?',
    helperText: 'Choose your typical reaction.',
    options: [
      { label: 'Check the actual evidence, statistics, and original scientific studies', value: 'check_studies', traitWeights: { research: 5, scientific: 4, analytical: 3 } },
      { label: 'Compare its price, ingredients, and reviews carefully before trusting it', value: 'compare_value', traitWeights: { analytical: 4, business: 3, practical: 2 } },
      { label: 'Think about how marketing and persuasion techniques were used in the ad', value: 'analyze_persuasion', traitWeights: { communication: 4, social: 2, creative: 2 } },
      { label: 'Discuss it with friends or elders to warn others if it seems misleading', value: 'warn_community', traitWeights: { social: 4, communication: 3, leadership: 2 } },
    ],
  },
  {
    order: 15,
    category: 'Analytical Thinking',
    questionType: 'likert',
    maxSelections: 1,
    questionText: 'I feel comfortable breaking a big confusing task into step-by-step checklists or rules.',
    helperText: 'Rate your comfort with structured planning.',
    options: likertOptions((s) => ({ analytical: Math.round(s * 0.8), leadership: Math.round(s * 0.6), technical: Math.round(s * 0.5) })),
  },

  // 6. Practical & Hands-On Interests (3)
  {
    order: 16,
    category: 'Practical & Hands-On Interests',
    questionType: 'likert',
    maxSelections: 1,
    questionText: 'I prefer building, fixing, or testing real things rather than only reading about them in theory.',
    helperText: 'Rate how strongly this describes you.',
    options: likertOptions((s) => ({ practical: s, technical: Math.round(s * 0.4) })),
  },
  {
    order: 17,
    category: 'Practical & Hands-On Interests',
    questionType: 'single',
    maxSelections: 1,
    questionText: 'Which hands-on environment sounds most appealing for a school project?',
    helperText: 'Choose one environment.',
    options: [
      { label: 'A workshop or robotics lab with tools, sensors, and prototypes', value: 'workshop_robotics', traitWeights: { practical: 5, technical: 4 } },
      { label: 'A biology/chemistry lab running real tests and microscope checks', value: 'wet_lab', traitWeights: { scientific: 5, practical: 4, research: 2 } },
      { label: 'An outdoor field site studying soil, buildings, or sports movement', value: 'outdoor_field', traitWeights: { practical: 5, scientific: 2, social: 2 } },
      { label: 'A design studio or media room editing visuals, audio, and layouts', value: 'media_studio', traitWeights: { creative: 5, practical: 3, communication: 2 } },
    ],
  },
  {
    order: 18,
    category: 'Practical & Hands-On Interests',
    questionType: 'single',
    maxSelections: 1,
    questionText: 'When a digital tool, bicycle, or household gadget stops working, you usually:',
    helperText: 'Pick what feels most like you.',
    options: [
      { label: 'Inspect it carefully to figure out which part failed and test a fix', value: 'inspect_fix', traitWeights: { practical: 5, technical: 3, analytical: 2 } },
      { label: 'Look up guides or ask an expert why it broke so I learn the rule', value: 'learn_why', traitWeights: { research: 4, analytical: 2 } },
      { label: 'Think of a creative workaround until it can be replaced', value: 'creative_workaround', traitWeights: { creative: 3, practical: 3 } },
      { label: 'Coordinate getting it repaired quickly so everyone’s schedule stays on track', value: 'coordinate_repair', traitWeights: { leadership: 3, business: 2, social: 2 } },
    ],
  },

  // 7. Research & Curiosity (3)
  {
    order: 19,
    category: 'Research & Curiosity',
    questionType: 'likert',
    maxSelections: 1,
    questionText: 'I enjoy spending quiet time investigating a question deeply until I truly understand it.',
    helperText: 'Rate your comfort with deep focus and inquiry.',
    options: likertOptions((s) => ({ research: s, analytical: Math.round(s * 0.5), scientific: Math.round(s * 0.4) })),
  },
  {
    order: 20,
    category: 'Research & Curiosity',
    questionType: 'single',
    maxSelections: 1,
    questionText: 'Would you prefer researching a topic deeply or executing a fast-paced practical project?',
    helperText: 'Choose where you lean most.',
    options: [
      { label: 'Researching deeply—reading sources, gathering data, and finding hidden insights', value: 'deep_research', traitWeights: { research: 5, analytical: 3, scientific: 2 } },
      { label: 'Building quickly—creating something tangible and seeing immediate results', value: 'fast_practical', traitWeights: { practical: 5, business: 2, creative: 2 } },
      { label: 'A balanced mix—researching enough to design or build something smarter', value: 'balanced_mix', traitWeights: { research: 3, practical: 3, technical: 2, creative: 2 } },
    ],
  },
  {
    order: 21,
    category: 'Research & Curiosity',
    questionType: 'multiple',
    maxSelections: 2,
    questionText: 'Which kinds of big questions intrigue you most?',
    helperText: 'Select up to 2 areas of curiosity.',
    options: [
      { label: 'How the human brain, emotions, and habits work', value: 'brain_behavior', traitWeights: { social: 3, research: 4, scientific: 3 } },
      { label: 'How diseases are cured and how cells function', value: 'cells_medicine', traitWeights: { scientific: 5, research: 4 } },
      { label: 'How laws, history, and economies shape fairness in society', value: 'law_econ_history', traitWeights: { research: 4, communication: 3, business: 2 } },
      { label: 'How intelligent software, data, or space tech can solve big problems', value: 'ai_space_tech', traitWeights: { technical: 4, analytical: 4, scientific: 2 } },
    ],
  },

  // 8. Communication & Social Interaction (3)
  {
    order: 22,
    category: 'Communication & Social Interaction',
    questionType: 'likert',
    maxSelections: 1,
    questionText: 'I enjoy explaining concepts clearly to others or helping classmates understand tricky ideas.',
    helperText: 'Rate how much you enjoy teaching or explaining.',
    options: likertOptions((s) => ({ communication: s, social: Math.round(s * 0.8), leadership: Math.round(s * 0.3) })),
  },
  {
    order: 23,
    category: 'Communication & Social Interaction',
    questionType: 'likert',
    maxSelections: 1,
    questionText: 'People often feel comfortable sharing their worries or ideas with me because I listen patiently.',
    helperText: 'Rate how strongly this describes you.',
    options: likertOptions((s) => ({ social: s, communication: Math.round(s * 0.6) })),
  },
  {
    order: 24,
    category: 'Communication & Social Interaction',
    questionType: 'scenario',
    maxSelections: 1,
    questionText: 'Scenario: Your friend is stressed about choosing subjects or preparing for a presentation. How do you usually help?',
    helperText: 'Select your natural response.',
    options: [
      { label: 'Listen calmly first so they feel understood and less anxious', value: 'listen_calmly', traitWeights: { social: 5, communication: 3 } },
      { label: 'Help them structure their notes and build a clear step-by-step plan', value: 'structure_plan', traitWeights: { analytical: 4, leadership: 3 } },
      { label: 'Help them make engaging slides, visuals, or memorable examples', value: 'make_visuals', traitWeights: { creative: 4, communication: 4 } },
      { label: 'Rehearse with them and coach their confidence and delivery', value: 'coach_delivery', traitWeights: { leadership: 4, communication: 4, social: 2 } },
    ],
  },

  // 9. Leadership & Teamwork (2)
  {
    order: 25,
    category: 'Leadership & Teamwork',
    questionType: 'single',
    maxSelections: 1,
    questionText: 'In a group project of four students, which role do you naturally step into?',
    helperText: 'Choose the role you gravitate toward.',
    options: [
      { label: 'Coordinator—organizing deadlines, dividing tasks, and keeping everyone aligned', value: 'coordinator', traitWeights: { leadership: 5, business: 3, communication: 2 } },
      { label: 'Specialist—focusing deeply on the research, calculations, or technical build', value: 'specialist', traitWeights: { analytical: 4, technical: 3, research: 3 } },
      { label: 'Designer & Storyteller—shaping how the final project looks and sounds', value: 'storyteller', traitWeights: { creative: 4, communication: 4 } },
      { label: 'Connector—making sure every teammate feels heard and supported', value: 'connector', traitWeights: { social: 5, communication: 3, leadership: 2 } },
    ],
  },
  {
    order: 26,
    category: 'Leadership & Teamwork',
    questionType: 'likert',
    maxSelections: 1,
    questionText: 'I feel energized when taking responsibility, organizing people, and turning ideas into action.',
    helperText: 'Rate how strongly this applies to you.',
    options: likertOptions((s) => ({ leadership: s, business: Math.round(s * 0.6), practical: Math.round(s * 0.3) })),
  },

  // 10. Preferred Working Environment (2)
  {
    order: 27,
    category: 'Preferred Working Environment',
    questionType: 'single',
    maxSelections: 1,
    questionText: 'Which daily work rhythm sounds most comfortable for your future self?',
    helperText: 'Imagine what kind of environment helps you thrive.',
    options: [
      { label: 'Working independently with deep focus on complex analysis, code, or research', value: 'deep_independent', traitWeights: { research: 4, analytical: 4, technical: 3 } },
      { label: 'Collaborating closely with people—patients, students, clients, or communities', value: 'people_centered', traitWeights: { social: 5, communication: 4 } },
      { label: 'Moving between studios, workshops, or outdoor sites building real work', value: 'active_studio_field', traitWeights: { practical: 5, creative: 3 } },
      { label: 'Fast-paced strategy meetings, pitches, negotiations, and team leadership', value: 'fast_strategy', traitWeights: { business: 5, leadership: 5, communication: 2 } },
    ],
  },
  {
    order: 28,
    category: 'Preferred Working Environment',
    questionType: 'multiple',
    maxSelections: 2,
    questionText: 'What matters most to you in a future career?',
    helperText: 'Select up to 2 values that resonate with you.',
    options: [
      { label: 'Solving tough puzzles and constantly learning new science or tech', value: 'value_learning', traitWeights: { analytical: 3, scientific: 3, technical: 3, research: 3 } },
      { label: 'Expressing originality and creating things people see or experience', value: 'value_creativity', traitWeights: { creative: 5, communication: 2 } },
      { label: 'Directly improving people’s health, rights, or everyday wellbeing', value: 'value_service', traitWeights: { social: 5, communication: 2 } },
      { label: 'Building organizations, financial stability, and leading initiatives', value: 'value_enterprise', traitWeights: { business: 5, leadership: 4 } },
      { label: 'Working outdoors, in labs, or with physical systems and craft', value: 'value_tangible', traitWeights: { practical: 5, scientific: 2 } },
    ],
  },
];
