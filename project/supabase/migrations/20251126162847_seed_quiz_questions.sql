/*
  # Seed Quiz Questions

  1. Data Seeding
    - Add sample quiz questions for each subject
    - Questions cover Pharmacology, Psychotherapy, Diagnostic Criteria, Neurobiology, Clinical Assessment, and Ethics & Law
    - Each question has stem, 4 options (A-D), correct answer, and rationales for each option
    - Questions are at varying difficulty levels (easy, medium, hard)

  2. Note
    - This is sample data for development and testing
    - In production, questions would be added through the admin interface
*/

-- Pharmacology Questions
INSERT INTO quiz_questions (subject_id, stem, option_a, option_b, option_c, option_d, correct_answer, rationale_a, rationale_b, rationale_c, rationale_d, difficulty)
VALUES 
(
  '9b343ce0-f875-4040-854f-729b45dbb078',
  'A 35-year-old patient with major depressive disorder reports persistent fatigue and weight gain after 3 months of treatment with paroxetine 40mg daily. What is the most appropriate next step?',
  'Increase paroxetine to 60mg daily',
  'Switch to bupropion XL 300mg daily',
  'Add methylphenidate 10mg twice daily',
  'Continue current dose and reassess in 3 months',
  'B',
  'Increasing the dose would likely worsen the side effects without significant therapeutic benefit.',
  'Correct. Bupropion has activating properties and is weight-neutral, making it ideal for addressing fatigue and weight gain.',
  'Adding a stimulant is not first-line and does not address the underlying medication side effects.',
  'Continuing would not address the troublesome side effects that may impact adherence.',
  'medium'
),
(
  '9b343ce0-f875-4040-854f-729b45dbb078',
  'Which of the following medications requires baseline and periodic monitoring of complete blood count (CBC) due to risk of agranulocytosis?',
  'Lithium',
  'Clozapine',
  'Valproate',
  'Lamotrigine',
  'B',
  'Lithium requires renal function and thyroid monitoring, not CBC for agranulocytosis.',
  'Correct. Clozapine carries a significant risk of agranulocytosis requiring mandatory CBC monitoring.',
  'Valproate requires liver function tests and CBC, but agranulocytosis is not the primary concern.',
  'Lamotrigine requires monitoring for rash (Stevens-Johnson syndrome), not agranulocytosis.',
  'easy'
),
(
  '9b343ce0-f875-4040-854f-729b45dbb078',
  'A patient taking an MAOI presents to the emergency department with severe headache, diaphoresis, and hypertension after eating aged cheese. What is the mechanism of this reaction?',
  'Serotonin syndrome from excessive serotonin',
  'Hypertensive crisis from tyramine accumulation',
  'Anticholinergic toxicity from drug interaction',
  'Neuroleptic malignant syndrome from dopamine blockade',
  'B',
  'This describes serotonin syndrome, which has different symptoms and mechanism.',
  'Correct. MAOIs prevent breakdown of tyramine, leading to hypertensive crisis.',
  'Anticholinergic toxicity presents differently with dry mouth, urinary retention, and confusion.',
  'NMS is associated with antipsychotics and presents with rigidity and fever.',
  'hard'
);

-- Psychotherapy Questions
INSERT INTO quiz_questions (subject_id, stem, option_a, option_b, option_c, option_d, correct_answer, rationale_a, rationale_b, rationale_c, rationale_d, difficulty)
VALUES
(
  '4db00bec-21af-4a36-9b51-85ca7ed59ccd',
  'A patient with borderline personality disorder frequently calls between sessions and threatens self-harm when sessions end. Which therapeutic approach is most appropriate?',
  'Increase session frequency to prevent crisis',
  'Refer immediately to inpatient psychiatric care',
  'Establish clear boundaries and crisis plan using DBT principles',
  'Terminate therapy due to risk of liability',
  'C',
  'Increasing sessions reinforces maladaptive behavior and does not address the core issue.',
  'Immediate hospitalization is not warranted unless there is imminent danger.',
  'Correct. DBT emphasizes boundaries, crisis planning, and teaching distress tolerance skills.',
  'Termination is premature and abandons the patient who needs structured support.',
  'medium'
),
(
  '4db00bec-21af-4a36-9b51-85ca7ed59ccd',
  'In cognitive behavioral therapy (CBT), what is the primary goal when addressing automatic negative thoughts?',
  'Eliminate all negative thinking',
  'Identify and challenge cognitive distortions',
  'Focus solely on positive affirmations',
  'Suppress unwanted thoughts',
  'B',
  'Eliminating all negative thoughts is unrealistic and not the goal of CBT.',
  'Correct. CBT aims to identify, examine, and modify distorted thinking patterns.',
  'Positive affirmations alone without examining underlying distortions is insufficient.',
  'Thought suppression is ineffective and can paradoxically increase negative thoughts.',
  'easy'
);

-- Diagnostic Criteria Questions
INSERT INTO quiz_questions (subject_id, stem, option_a, option_b, option_c, option_d, correct_answer, rationale_a, rationale_b, rationale_c, rationale_d, difficulty)
VALUES
(
  '5a0a47c4-a76a-4ad5-8b68-e88ab68e5bfd',
  'A 28-year-old woman reports experiencing 5 days of elevated mood, increased energy, decreased need for sleep (3 hours nightly), and starting multiple new projects. She has no history of mania but has had previous depressive episodes. What is the most likely diagnosis?',
  'Bipolar I Disorder',
  'Bipolar II Disorder',
  'Cyclothymic Disorder',
  'Major Depressive Disorder',
  'B',
  'Bipolar I requires a full manic episode (7+ days or hospitalization), not just hypomania.',
  'Correct. This describes a hypomanic episode (4-6 days) with history of depression, indicating Bipolar II.',
  'Cyclothymia requires chronic symptoms over 2+ years without meeting full criteria.',
  'Depression alone does not explain the current hypomanic symptoms.',
  'medium'
),
(
  '5a0a47c4-a76a-4ad5-8b68-e88ab68e5bfd',
  'According to DSM-5, how many symptoms must be present for a diagnosis of major depressive disorder, and for how long?',
  'At least 3 symptoms for 2 weeks',
  'At least 5 symptoms for 2 weeks',
  'At least 5 symptoms for 6 months',
  'At least 7 symptoms for 1 month',
  'B',
  'At least 5 symptoms are required, not 3.',
  'Correct. DSM-5 requires at least 5 symptoms present during the same 2-week period.',
  'The duration is 2 weeks, not 6 months.',
  'At least 5 symptoms are required, and duration is 2 weeks, not 1 month.',
  'easy'
);

-- Neurobiology Questions
INSERT INTO quiz_questions (subject_id, stem, option_a, option_b, option_c, option_d, correct_answer, rationale_a, rationale_b, rationale_c, rationale_d, difficulty)
VALUES
(
  'ba323239-f703-460e-afde-1b5f94628a3c',
  'Which neurotransmitter system is primarily implicated in the reward pathway and is often dysregulated in substance use disorders?',
  'Serotonin',
  'GABA',
  'Dopamine',
  'Glutamate',
  'C',
  'Serotonin is involved in mood regulation, not primarily reward.',
  'GABA is inhibitory and involved in anxiety, not reward.',
  'Correct. Dopamine in the mesolimbic pathway is central to reward and addiction.',
  'Glutamate is excitatory but not the primary reward pathway neurotransmitter.',
  'easy'
),
(
  'ba323239-f703-460e-afde-1b5f94628a3c',
  'A patient presents with symptoms of psychosis. Neuroimaging shows enlarged ventricles and decreased gray matter in the prefrontal cortex. These findings are most consistent with which disorder?',
  'Major depressive disorder',
  'Bipolar disorder',
  'Schizophrenia',
  'Generalized anxiety disorder',
  'C',
  'Depression does not typically show these structural brain changes.',
  'Bipolar disorder may show some brain changes but not this specific pattern.',
  'Correct. Schizophrenia is associated with enlarged ventricles and prefrontal cortex abnormalities.',
  'Anxiety disorders do not show these structural changes.',
  'medium'
);

-- Clinical Assessment Questions
INSERT INTO quiz_questions (subject_id, stem, option_a, option_b, option_c, option_d, correct_answer, rationale_a, rationale_b, rationale_c, rationale_d, difficulty)
VALUES
(
  '39c1ab4c-8d59-4ae8-bdc5-772902768bf3',
  'During a mental status exam, a patient responds to questions only after significant delays and with single-word answers. This is best described as:',
  'Thought blocking',
  'Poverty of speech',
  'Circumstantial thinking',
  'Flight of ideas',
  'B',
  'Thought blocking is sudden interruption of thought, not consistent delayed responses.',
  'Correct. Poverty of speech (alogia) involves decreased verbal output and content.',
  'Circumstantial thinking includes excessive unnecessary details while reaching the point.',
  'Flight of ideas involves rapid shifting between loosely connected topics.',
  'easy'
),
(
  '39c1ab4c-8d59-4ae8-bdc5-772902768bf3',
  'When assessing suicide risk, which factor is considered the most significant predictor of future attempts?',
  'Current suicidal ideation',
  'Family history of suicide',
  'Previous suicide attempts',
  'Recent stressful life event',
  'C',
  'Current ideation is important but not the strongest predictor.',
  'Family history increases risk but is not the strongest predictor.',
  'Correct. Previous suicide attempts are the strongest predictor of future attempts.',
  'Stressors are relevant but not as predictive as past attempts.',
  'medium'
);

-- Ethics & Law Questions
INSERT INTO quiz_questions (subject_id, stem, option_a, option_b, option_c, option_d, correct_answer, rationale_a, rationale_b, rationale_c, rationale_d, difficulty)
VALUES
(
  '94345e96-4eae-4ebe-8522-b6088ce898a4',
  'A patient discloses plans to harm a specific individual. According to the Tarasoff decision, what is the clinician''s primary duty?',
  'Maintain confidentiality at all costs',
  'Warn the intended victim and notify authorities',
  'Document in the chart only',
  'Refer to another provider',
  'B',
  'Confidentiality must be broken when there is imminent danger to others.',
  'Correct. Tarasoff established the duty to warn intended victims and notify authorities.',
  'Documentation alone does not fulfill the duty to protect.',
  'Referral does not address the immediate danger.',
  'easy'
),
(
  '94345e96-4eae-4ebe-8522-b6088ce898a4',
  'A 16-year-old requests treatment for depression but does not want parents informed. In most states, which principle guides the decision about parental notification?',
  'Absolute confidentiality for all adolescents',
  'Mature minor doctrine and state-specific laws',
  'Always require parental consent for minors',
  'Defer to the adolescent''s wishes in all cases',
  'B',
  'Adolescent confidentiality is not absolute and depends on circumstances.',
  'Correct. Mature minor laws and state regulations vary regarding adolescent consent and confidentiality.',
  'Parental consent is not always required, especially for mature minors in certain situations.',
  'Deferring entirely to the adolescent ignores legal and safety considerations.',
  'medium'
);
