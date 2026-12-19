#!/usr/bin/env python3
"""Tag USMLE sample questions with NBME CBSSA-style content areas.

Adds three fields to every question in questions.jsonl:
  - system_tag       one of the 9 CBSSA "Performance by System" categories
  - discipline_tag   one of the 9 CBSSA "Performance by Discipline" categories
  - physician_task   one of the 3 CBSSA "Performance by Physician Task" categories

The classifier is a weighted keyword matcher over the stem + answer options.
It is deterministic and free; questions it cannot classify get the
"Multisystem Processes & Disorders" system and are flagged in the summary.

Usage:  python scripts/tag_questions.py [--dry-run]
"""
import argparse
import json
import os
import re
import sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATH = os.path.join(ROOT, 'questions.jsonl')

# ---------------------------------------------------------------------------
# NBME CBSSA content areas (as printed in the 2024-2026 Examinee
# Performance Report).
# ---------------------------------------------------------------------------

SYSTEMS = [
    'Reproductive & Endocrine Systems',
    'Respiratory and Renal/Urinary Systems',
    'Behavioral Health & Nervous Systems/Special Senses',
    'Blood & Lymphoreticular/Immune Systems',
    'Multisystem Processes & Disorders',
    'Musculoskeletal, Skin & Subcutaneous Tissue',
    'Cardiovascular System',
    'Gastrointestinal System',
    'Biostatistics & Epidemiology/Population Health',
]

DISCIPLINES = [
    'Pathology',
    'Physiology',
    'Microbiology & Immunology',
    'Pharmacology',
    'Biochemistry & Nutrition',
    'Gross Anatomy & Embryology',
    'Behavioral Sciences',
    'Histology & Cell Biology',
    'Genetics',
]

PHYSICIAN_TASKS = [
    'Medical Knowledge: Applying Foundational Science Concepts',
    'Patient Care: Diagnosis',
    'Practice-based Learning and Improvement: Evidence-Based Medicine',
]

# ---------------------------------------------------------------------------
# Keyword -> weight maps.  Terms are matched as whole words / short phrases on
# lower-cased text.  Longer, more specific phrases get higher weight.
# ---------------------------------------------------------------------------

# Systems --------------------------------------------------------------------

SYSTEM_TERMS = {
    'Cardiovascular System': {
        'chest pain': 3, 'heart': 2, 'cardiac': 3, 'coronary': 3, 'myocardial': 4,
        'infarction': 2, 'angina': 3, 'murmur': 3, 'ecg': 2, 'electrocardiogram': 3,
        'echocardiogram': 3, 'ejection fraction': 3, 'aortic': 2, 'mitral': 2,
        'tricuspid': 2, 'pulmonic': 2, 'valve': 2, 'hypertension': 2, 'hypotension': 2,
        'atrial': 2, 'ventricular': 2, 'tachycardia': 2, 'bradycardia': 2,
        'arrhythmia': 3, 'fibrillation': 2, 'pericarditis': 3, 'endocarditis': 3,
        'myocarditis': 3, 'atherosclerosis': 3, 'stent': 2, 'angioplasty': 2,
        'cabg': 2, 'jugular venous': 3, 'syncope': 2, 'palpitations': 2,
        'claudication': 2, 'aneurysm': 2, 'raynaud': 2, 'deep vein': 2,
        'pulmonary embolism': 2, 'cardiac output': 3, 'stroke volume': 3,
        'ck-mb': 2, 'troponin': 3, 'congestive': 2, 'cardiomyopathy': 3,
        'cyanosis': 2, 'clubbing': 1, 'edema': 1, 'lipid': 1, 'cholesterol': 1,
        'ldl': 1, 'hdl': 1, 'statins': 2, 'warfarin': 1, 'beta blocker': 2,
        'ace inhibitor': 2, 'aldosterone': 1,
    },
    'Respiratory and Renal/Urinary Systems': {
        'dyspnea': 3, 'cough': 2, 'sputum': 2, 'wheez': 2, 'asthma': 3, 'copd': 3,
        'emphysema': 3, 'chronic bronchitis': 3, 'pneumonia': 3, 'pneumothorax': 3,
        'pleural': 2, 'pleuritic': 2, 'lung': 2, 'pulmonary': 2, 'respiratory': 1,
        'arterial blood': 2, 'blood gas': 2, 'pao2': 2, 'paco2': 2, 'fev1': 2,
        'spirometry': 2, 'tuberculosis': 3, 'hemoptysis': 2, 'hypoxia': 2,
        'apnea': 2, 'oxygen': 1, 'ventilation': 2, 'lung function': 2,
        'kidney': 2, 'renal': 2, 'nephron': 2, 'creatinine': 2, 'urea nitrogen': 2,
        'bun': 1, 'urine': 1, 'urinary': 2, 'dysuria': 2, 'hematuria': 2,
        'proteinuria': 2, 'polyuria': 2, 'oliguria': 2, 'nocturia': 2,
        'nephrotic': 3, 'nephritic': 3, 'glomerul': 2, 'pyelonephritis': 3,
        'cystitis': 3, 'dialysis': 2, 'hemodialysis': 2, 'prostate': 2,
        'bladder': 2, 'ureter': 2, 'calculus': 1, 'nephrolithiasis': 3,
        'hydronephrosis': 3, 'renal failure': 3, 'chronic kidney': 3,
        'acid-base': 2, 'anion gap': 2, 'ketoacidosis': 1, 'hyperkalemia': 2,
        'hyponatremia': 1, 'diuresis': 1, 'uremia': 2, 'azotemia': 3,
        'micturition': 2, 'urgency': 1, 'frequency': 1,
    },
    'Gastrointestinal System': {
        'abdominal pain': 3, 'nausea': 2, 'vomiting': 2, 'diarrhea': 2,
        'constipation': 2, 'abdominal': 2, 'stomach': 2, 'gastric': 2,
        'gastritis': 3, 'ulcer': 2, 'peptic': 2, 'hepat': 2, 'liver': 2,
        'cirrhosis': 3, 'jaundice': 2, 'bilirubin': 2, 'pancreatitis': 3,
        'pancrea': 1, 'gallbladder': 2, 'cholecystitis': 3, 'cholangitis': 3,
        'biliary': 2, 'appendix': 2, 'appendicitis': 3, 'bowel': 2, 'colon': 2,
        'colitis': 2, 'crohn': 3, 'intestinal': 2, 'esophag': 2, 'dysphagia': 3,
        'hematemesis': 3, 'melena': 3, 'rectal': 2, 'hemorrhoid': 2, 'hernia': 2,
        'peritonitis': 3, 'ascites': 2, 'celiac': 3, 'malabsorption': 3,
        'lactose': 2, 'endoscopy': 2, 'colonoscopy': 2, 'biopsy': 1,
        'stool': 1, 'bowel obstruction': 3, 'diverticul': 2, 'polyp': 2,
        'colorectal': 2, 'achalasia': 3, 'varices': 2, 'spleen': 1,
        'amylase': 2, 'lipase': 2, 'transaminase': 2, 'ast': 1, 'alt': 1,
        'alkaline phosphatase': 2, 'albumin': 1, 'prothrombin': 1,
    },
    'Reproductive & Endocrine Systems': {
        'pregnan': 2, 'gravida': 3, 'para': 1, 'menstrual': 3, 'menses': 2,
        'ovarian': 2, 'ovary': 2, 'uterus': 2, 'uterine': 2, 'cervix': 2,
        'cervical': 2, 'vagina': 2, 'vaginal': 2, 'endometri': 2,
        'testis': 2, 'testicular': 2, 'scrotum': 2, 'semen': 2, 'sperm': 2,
        'prostate': 1, 'breast': 2, 'contracepti': 2, 'menarche': 2,
        'menopause': 2, 'fertility': 2, 'infertil': 2, 'obstetric': 3,
        'labor': 1, 'delivery': 1, 'postpartum': 2, 'fetus': 2, 'fetal': 2,
        'gestation': 2, 'trimester': 2, 'pcоs': 2, 'ovulation': 2,
        'thyroid': 3, 'tsh': 2, 'thyroxine': 2, 't3': 1, 't4': 2, 'goiter': 3,
        'adrenal': 3, 'cortisol': 2, 'aldosterone': 1, 'pituitary': 3,
        'hypothalam': 2, 'prolactin': 2, 'growth hormone': 2, 'insulin': 2,
        'diabetes': 2, 'glucose': 1, 'hba1c': 2, 'hyperglycemi': 3,
        'hypoglycemi': 3, 'parathyroid': 3, 'calcitonin': 2, 'vitamin d': 1,
        'cushing': 3, 'addison': 3, 'siadh': 3, 'acromegaly': 3,
        'hirsutism': 2, 'puberty': 2, 'androgen': 2, 'estrogen': 2,
        'testosterone': 2, 'progesterone': 2, 'lh': 1, 'fsh': 1, 'prolactinoma': 3,
    },
    'Behavioral Health & Nervous Systems/Special Senses': {
        'depress': 2, 'anxiety': 2, 'suicid': 2, 'bipolar': 3, 'mania': 2,
        'schizophren': 3, 'psychosis': 2, 'hallucinat': 2, 'delusion': 2,
        'alcohol': 1, 'substance': 1, 'opioid': 1, 'withdrawal': 1,
        'seizure': 2, 'epilep': 2, 'headache': 2, 'migraine': 2, 'seizures': 2,
        'stroke': 2, 'neurologic': 2, 'neuro': 1, 'dementia': 3, 'alzheimer': 3,
        'parkinson': 3, 'multiple sclerosis': 3, 'neuropathy': 2, 'cranial nerve': 2,
        'spinal cord': 2, 'brain': 1, 'meningitis': 3, 'encephalitis': 3,
        'seizure': 2, 'tremor': 2, 'ataxia': 2, 'aphasia': 2, 'hemiplegia': 2,
        'paresthesia': 2, 'weakness': 1, 'vertigo': 2, 'dizziness': 1,
        'vision': 1, 'visual': 1, 'blindness': 2, 'eye': 1, 'retina': 2,
        'glaucoma': 3, 'cataract': 3, 'conjunctiv': 2, 'pupil': 2, 'ptosis': 2,
        'hearing': 1, 'deafness': 2, 'ear': 1, 'tinnitus': 2, 'otitis': 2,
        'olfactory': 1, 'taste': 1, 'speech': 1, 'language': 1, 'memory': 1,
        'confusion': 2, 'delirium': 2, 'autism': 2, 'adhd': 2, 'ptsd': 2,
        'obsessive': 2, 'anorexia': 1, 'bulimia': 2, 'insomnia': 2, 'sleep': 1,
    },
    'Blood & Lymphoreticular/Immune Systems': {
        'anemia': 3, 'hemoglobin': 1, 'hematocrit': 2, 'platelet': 2,
        'thrombocytopeni': 3, 'leukocyt': 2, 'leukemia': 3, 'lymphoma': 3,
        'lymph': 2, 'lymph node': 2, 'lymphadenopathy': 3, 'spleen': 2,
        'splenomegaly': 3, 'bleed': 1, 'bruise': 1, 'petechiae': 2,
        'transfusion': 2, 'coagulat': 2, 'clotting': 2, 'hemophilia': 3,
        'thrombosis': 2, 'thrombus': 2, 'neutropeni': 3, 'neutrophil': 2,
        'lymphocyte': 2, 'eosinophil': 2, 'basophil': 1, 'immunodeficiency': 3,
        'autoimmun': 2, 'lupus': 2, 'antibody': 1, 'antigen': 1, 'complement': 1,
        'anaphylaxis': 3, 'allerg': 2, 'histamine': 1, 'hiv': 2, 'aids': 2,
        'cd4': 2, 'b cell': 2, 't cell': 2, 'mhc': 2, 'interleukin': 1,
        'vaccin': 1, 'sepsis': 2, 'septic': 2, 'sickle cell': 3, 'thalassemia': 3,
        'iron deficiency': 2, 'ferritin': 2, 'reticulocyt': 2, 'marrow': 2,
        'polycythemi': 3, 'myeloma': 3, 'hodgkin': 3, 'metastas': 1,
    },
    'Musculoskeletal, Skin & Subcutaneous Tissue': {
        'joint': 2, 'arthralgia': 2, 'arthritis': 3, 'osteoarthritis': 3,
        'rheumatoid': 3, 'gout': 3, 'muscle': 2, 'myalgia': 2, 'back pain': 2,
        'fracture': 2, 'bone': 1, 'osteoporos': 3, 'scoliosis': 3,
        'sarcoma': 2, 'tendon': 2, 'ligament': 2, 'sprain': 2, 'strain': 1,
        'sl joint': 1, 'rash': 2, 'skin': 2, 'dermat': 2, 'dermatitis': 3,
        'psorias': 3, 'eczema': 3, 'acne': 2, 'vesicle': 1, 'macule': 1,
        'papule': 1, 'ulcer': 1, 'wound': 1, 'burn': 1, 'cellulitis': 3,
        'abscess': 2, 'melanoma': 3, 'nevus': 2, 'mole': 1, 'fungal': 1,
        'tinea': 3, 'herpes': 2, 'scabies': 2, 'subcutaneous': 2,
        'scleroderma': 3, 'sjogren': 2, 'vasculitis': 2, 'myositis': 2,
        'fibromyalgia': 2, 'osteomyelitis': 3, 'amputation': 1,
    },
    'Biostatistics & Epidemiology/Population Health': {
        'study': 1, 'cohort': 3, 'case-control': 3, 'randomized': 2,
        'incidence': 3, 'prevalence': 3, 'sensitivity': 2, 'specificity': 2,
        'positive predictive': 3, 'negative predictive': 3, 'odds ratio': 3,
        'relative risk': 3, 'confidence interval': 2, 'p value': 2, 'p-value': 2,
        'statistical': 2, 'significantly': 1, 'sample': 1, 'trial': 1,
        'placebo': 2, 'screening': 2, 'screening test': 2, 'vaccinat': 1,
        'epidemiolog': 2, 'prevention': 1, 'mortality': 1, 'life expectancy': 2,
        'sensitivity': 2, 'likelihood ratio': 3, 'number needed': 3,
        'standard deviation': 2, 'median': 1, 'mean': 1, 'distribution': 1,
        'chi-square': 2, 't-test': 2, 'anova': 2, 'regression': 2,
        'population': 1, 'health care': 1, 'insurance': 1, 'access': 1,
        'disparit': 2, 'outbreak': 2, 'surveillance': 2, 'lead time': 2,
        'social': 1, 'socioeconomic': 2, 'smoking cessation': 1,
    },
    'Multisystem Processes & Disorders': {
        'sepsis': 2, 'shock': 2, 'fever': 1, 'fatigue': 1, 'weight loss': 1,
        'obesity': 2, 'malnutri': 3, 'trauma': 2, 'burn': 1, 'poison': 2,
        'intoxicat': 2, 'overdose': 2, 'anaphyla': 2, 'chronic disease': 1,
        'syndrome': 0, 'genetic': 1, 'inflammation': 1, 'amyloid': 2,
        'cachexia': 2, 'irradiation': 1, 'radiation': 1, 'dehydration': 2,
        'electrolyte': 1, 'acidosis': 1, 'alkalosis': 1, 'hypoxia': 1,
        'multiple organ': 3, 'dic': 2, 'disseminated': 1, 'pregnancy': 1,
        'down syndrome': 2, 'turner': 2, 'marfan': 2, 'neurofibromat': 2,
        'tuberous': 2, 'fragile x': 2,
    },
}

# Disciplines ----------------------------------------------------------------

DISCIPLINE_TERMS = {
    'Pathology': {
        'biopsy': 2, 'tumor': 2, 'carcinoma': 3, 'adenocarcinoma': 3, 'sarcoma': 3,
        'lymphoma': 3, 'leukemia': 3, 'melanoma': 3, 'metasta': 2, 'malignan': 2,
        'neoplas': 2, 'mass': 1, 'nodule': 1, 'hyperplasia': 3, 'dysplasia': 3,
        'metaplasia': 3, 'atrophy': 2, 'necrosis': 3, 'infarct': 2,
        'inflammation': 2, 'granuloma': 3, 'fibrosis': 2, 'cirrhosis': 2,
        'sclerosis': 2, 'edema': 1, 'hemorrhage': 2, 'thrombus': 2, 'embol': 2,
        'ischemi': 2, 'apoptosis': 2, 'staging': 2, 'grade': 1, 'cells': 1,
        'histolog': 2, 'microscop': 2, 'patholog': 2, 'specimen': 1,
        'autopsy': 2, 'lesion': 1, 'ulcer': 2, 'cyst': 1, 'polyp': 2,
    },
    'Physiology': {
        'receptor': 1, 'secretion': 1, 'regulation': 1, 'mechanism': 1,
        'potential': 1, 'membrane': 1, 'channel': 1, 'transport': 1,
        'osmolarity': 2, 'osmolality': 2, 'homeostasis': 2, 'reflex': 1,
        'cardiac output': 2, 'blood pressure': 1, 'pulmonary function': 2,
        'ventilation': 1, 'perfusion': 1, 'oxygen saturation': 1,
        'clearance': 1, 'filtration': 1, 'reabsorption': 1, 'gradient': 1,
        'cardiac cycle': 2, 'action potential': 2, 'contractility': 2,
        'compliance': 1, 'resistance': 1, 'baroreceptor': 2, 'chemoreceptor': 2,
    },
    'Microbiology & Immunology': {
        'bacter': 2, 'bacteria': 2, 'staphylococc': 3, 'streptococc': 3,
        'pseudomonas': 3, 'klebsiella': 3, 'escherichia': 3, 'e. coli': 3,
        'salmonella': 3, 'shigella': 3, 'campylobacter': 3, 'listeria': 3,
        'clostridium': 3, 'mycobacter': 3, 'mycoplasma': 3, 'chlamydia': 3,
        'rickettsia': 3, 'spirochete': 3, 'treponema': 3, 'borrelia': 3,
        'virus': 2, 'viral': 2, 'influenza': 2, 'herpes': 2, 'varicella': 2,
        'cytomegalovirus': 2, 'cmv': 2, 'epstein': 2, 'ebv': 2, 'hiv': 2,
        'hepatitis': 2, 'rotavirus': 2, 'rhinovirus': 2, 'rabies': 2, 'polio': 2,
        'fungal': 2, 'fungus': 2, 'candida': 3, 'aspergill': 3, 'histoplasm': 3,
        'coccidioid': 3, 'cryptococc': 3, 'pneumocystis': 3, 'parasite': 2,
        'helminth': 2, 'protozoa': 2, 'giardia': 3, 'malaria': 3,
        'toxoplasma': 3, 'culture': 2, 'gram': 2, 'stain': 1, 'antibiotic': 1,
        'antibody': 1, 'antigen': 1, 'immune': 2, 'immunoglobulin': 1,
        'iga': 1, 'igg': 1, 'igm': 1, 'ige': 1, 'complement': 1, 't cell': 2,
        'b cell': 2, 'cd4': 2, 'cd8': 2, 'mhc': 2, 'dendritic': 1,
        'macrophage': 1, 'neutrophil': 1, 'interferon': 1, 'vaccine': 1,
        'immunity': 2, 'infection': 1, 'infectious': 1, 'transmission': 1,
        'contagious': 1, 'virulence': 2, 'toxin': 1, 'spore': 2,
    },
    'Pharmacology': {
        'drug': 2, 'medication': 1, 'inhibit': 1, 'inhibitor': 1, 'agonist': 2,
        'antagonist': 2, 'blocker': 2, 'enzyme': 1, 'receptor': 1,
        'metabolism': 1, 'half-life': 2, 'clearance': 1, 'dose': 1,
        'dosing': 1, 'adverse': 1, 'side effect': 2, 'toxicity': 1,
        'therapeutic': 1, 'generic': 1, 'bioavailability': 2, 'cytochrome': 2,
        'pharmacokinet': 2, 'pharmacodynam': 2, 'therapeutic index': 2,
        'first-order': 2, 'zero-order': 2, 'metaboliz': 1, 'excret': 1,
        'renal clearance': 1, 'plasma protein': 1, 'volume of distribution': 3,
        'prodrug': 2, 'antidote': 2, 'chelat': 1, 'antibiotic': 1,
        'penicillin': 1, 'chemo': 1, 'chemotherap': 1, 'anesthetic': 1,
        'narcotic': 1, 'opioid': 1, 'nsaid': 2, 'steroid': 1, 'diuretic': 1,
    },
    'Biochemistry & Nutrition': {
        'vitamin': 2, 'deficiency': 1, 'enzyme': 1, 'dehydrogenase': 2,
        'kinase': 1, 'phosphatase': 1, 'synthase': 1, 'synthase': 1,
        'glycolysis': 2, 'gluconeogenesis': 2, 'krebs': 2, 'citric acid': 2,
        'oxidative phosphorylation': 2, 'fatty acid': 2, 'beta-oxidation': 2,
        'ketone': 2, 'amino acid': 2, 'urea cycle': 3, 'purine': 1,
        'pyrimidine': 1, 'dna': 1, 'rna': 1, 'transcription': 1,
        'translation': 1, 'mitochondri': 1, 'metabol': 1, 'glycogen': 2,
        'lysosom': 1, 'peroxisom': 1, 'nutrition': 1, 'calorie': 1,
        'protein': 1, 'lipid': 1, 'cholesterol': 1, 'lipoprotein': 2,
        'thiamin': 2, 'riboflavin': 2, 'niacin': 2, 'b12': 2, 'folate': 2,
        'folic acid': 2, 'scurvy': 2, 'pellagra': 2, 'rickets': 2, 'beriberi': 2,
        'cobalamin': 2, 'homocyst': 2, 'phenylketonur': 3, 'galactosem': 2,
    },
    'Gross Anatomy & Embryology': {
        'nerve': 1, 'artery': 2, 'vein': 1, 'muscle': 1, 'anatomy': 2,
        'branchial': 2, 'pharyngeal': 2, 'neural crest': 2, 'neural tube': 2,
        'somite': 2, 'mesoderm': 2, 'endoderm': 2, 'ectoderm': 2,
        'embryo': 2, 'embryonic': 2, 'embryolog': 3, 'gestation': 1,
        'trimester': 1, 'fetal': 1, 'foramen': 2, 'fossa': 2, 'canal': 1,
        'ligament': 1, 'tendon': 1, 'fascia': 2, 'plexus': 2, 'dermatome': 3,
        'myotome': 3, 'lymph node': 1, 'posterior': 1, 'anterior': 1,
        'medial': 1, 'lateral': 1, 'innervat': 2, 'supply': 1, 'origin': 1,
        'insertion': 1, 'development': 1, 'remnant': 2, 'duct': 1, 'arch': 1,
        'aortic arch': 3, 'septum': 2, 'septal': 2, 'tetralogy': 2,
        'transposition': 2, 'patent': 1, 'cleft': 2, 'encephalocele': 3,
        'spina bifida': 3, 'anencephaly': 3, 'omphalocele': 3, 'gastroschisis': 3,
    },
    'Behavioral Sciences': {
        'depress': 2, 'anxiety': 2, 'psychiatr': 2, 'mental status': 2,
        'mood': 2, 'affect': 1, 'counsel': 1, 'interview': 1, 'behavior': 1,
        'behaviour': 1, 'addiction': 2, 'alcohol': 1, 'smoking': 1,
        'stages of change': 2, 'grief': 2, 'suicid': 1, 'confidentiality': 2,
        'consent': 2, 'informed': 1, 'abuse': 1, 'neglect': 1, 'development': 1,
        'milestone': 1, 'autism': 1, 'adhd': 2, 'learning': 1, 'sleep': 1,
        'placebo': 1, 'obsessive': 1, 'ptsd': 2, 'bipolar': 1, 'psycho': 1,
        'coping': 2, 'support group': 2, 'physician-patient': 2,
    },
    'Histology & Cell Biology': {
        'histolog': 2, 'cell': 1, 'organelle': 2, 'mitochondri': 1,
        'ribosom': 2, 'golgi': 2, 'endoplasmic': 2, 'lysosom': 2,
        'peroxisom': 2, 'cytoskeleton': 2, 'microtubule': 2, 'actin': 1,
        'membrane': 1, 'epitheli': 1, 'squamous': 2, 'columnar': 2,
        'cuboidal': 2, 'connective': 1, 'collagen': 2, 'elastin': 2,
        'keratin': 2, 'smooth muscle': 1, 'striated': 1, 'sarcomere': 2,
        'synapse': 1, 'axon': 1, 'dendrite': 2, 'myelin': 2, 'glia': 2,
        'ciliated': 2, 'microvilli': 2, 'junction': 1, 'desmosome': 2,
        'gap junction': 2, 'tight junction': 2, 'apoptosis': 1, 'mitosis': 2,
        'meiosis': 1, 'cell cycle': 2, 'nucleus': 1, 'chromatin': 2,
        'staining': 1, 'microscopy': 1, 'electron': 1,
    },
    'Genetics': {
        'gene': 2, 'genetic': 2, 'genome': 2, 'mutation': 2, 'allele': 2,
        'genotype': 2, 'phenotype': 2, 'homozyg': 2, 'heterozyg': 2,
        'chromosome': 2, 'chromosomal': 2, 'trisomy': 3, 'monosomy': 3,
        'x-linked': 3, 'autosomal': 2, 'dominant': 1, 'recessive': 1,
        'inheritance': 2, 'carrier': 1, 'pedigree': 3, 'family history': 1,
        'polymorphism': 2, 'snp': 2, 'nucleotide': 1, 'dna': 1, 'rna': 1,
        'pcr': 2, 'sequencing': 2, 'microarray': 2, 'karyotype': 3,
        'translocation': 2, 'deletion': 1, 'duplication': 2, 'inversion': 1,
        'penetrance': 2, 'expressivity': 2, 'anticipation': 2, 'imprinting': 2,
        'maternal': 1, 'mitochondrial': 1, 'fragile x': 2, 'turner': 2,
        'klinefelter': 2, 'down syndrome': 2, 'edwards': 2, 'patau': 2,
        'mosaicism': 2, 'nondisjunction': 2, 'recombination': 2,
        'hardy-weinberg': 3, 'linkage': 1, 'lod': 1, 'gene therapy': 1,
        'screening': 1, 'hereditary': 2, 'familial': 1,
    },
}

# Physician task ---------------------------------------------------------------

PT_EVIDENCE = [
    'study', 'trial', 'researchers', 'investigator', 'students', 'cohort',
    'case-control', 'randomized', 'sensitivity', 'specificity', 'prevalence',
    'incidence', 'odds ratio', 'relative risk', 'confidence interval',
    'p value', 'p-value', 'statistically significant', 'sample', 'survey',
    'screening', 'questionnaire', 'meta-analysis', 'systematic review',
]

PT_DIAGNOSIS = [
    'most likely diagnosis', 'diagnosis', 'which of the following is the most likely',
    'most likely cause', 'most likely underlying', 'most likely explanation',
    'most likely responsible', 'most likely organism', 'most likely affected',
    'which of the following best explains', 'most likely finding', 'next step',
    'most appropriate next step', 'most appropriate management',
    'most appropriate diagnostic', 'most appropriate initial',
    'most appropriate treatment', 'most likely demonstrates', 'most likely shows',
    'what is the most likely', 'by which mechanism', 'most likely mechanism',
]

# Words that hint at a Diagnosis-task stem (i.e. task is deciding the diagnosis)
PT_DIAGNOSIS_WORDS = ['most likely', 'diagnosis', 'diagnostic', 'which of the following']


_COMPILED = {}


def _patterns(terms):
    """Compile each term-dict once into a list of (regex, weight)."""
    key = id(terms)
    cached = _COMPILED.get(key)
    if cached is not None:
        return cached
    pats = []
    for term, weight in terms.items():
        if ' ' in term:
            pats.append((re.compile(re.escape(term)), weight))
        else:
            pats.append((re.compile(r'\b' + re.escape(term) + r'\w*'), weight))
    _COMPILED[key] = pats
    return pats


def count_matches(text, terms):
    score = 0
    for rx, weight in _patterns(terms):
        score += weight * sum(1 for _ in rx.finditer(text))
    return score


def classify(q):
    text = (q.get('stem', '') + ' ' + ' '.join(q.get('options', {}).values())).lower()

    sys_scores = {name: count_matches(text, terms) for name, terms in SYSTEM_TERMS.items()}
    best_sys = max(sys_scores, key=sys_scores.get)
    if sys_scores[best_sys] == 0:
        best_sys = 'Multisystem Processes & Disorders'

    disc_scores = {name: count_matches(text, terms) for name, terms in DISCIPLINE_TERMS.items()}
    best_disc = max(disc_scores, key=disc_scores.get)
    if disc_scores[best_disc] == 0:
        best_disc = 'Pathology'

    # Physician task — mirror the CBSSA mix (Medical Knowledge 60-70%,
    # Patient Care: Diagnosis 20-25%, EBM 4-6%).
    #   EBM        = evidence / study / biostatistics questions
    #   Diagnosis  = the answer is a diagnosis / underlying cause / explanation
    #   else       = Medical Knowledge: Applying Foundational Science Concepts
    stem_lower = q.get('stem', '').lower()
    ev = sum(1 for w in PT_EVIDENCE if w in text)
    diag_phrase = any(
        p in stem_lower
        for p in [
            'most likely diagnosis',
            'most likely cause',
            'most likely underlying',
            'most likely explanation',
            'most likely responsible',
            'most likely organism',
            'most likely source',
            'most likely etiology',
            'most likely process',
        ]
    )
    if ev >= 3:
        task = 'Practice-based Learning and Improvement: Evidence-Based Medicine'
    elif diag_phrase:
        task = 'Patient Care: Diagnosis'
    else:
        task = 'Medical Knowledge: Applying Foundational Science Concepts'

    return best_sys, best_disc, task


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dry-run', action='store_true')
    args = ap.parse_args()

    rows = [json.loads(l) for l in open(PATH, encoding='utf-8') if l.strip()]
    sysc, discc, taskc = Counter(), Counter(), Counter()
    unmatched = 0

    for q in rows:
        s, d, t = classify(q)
        q['system_tag'] = s
        q['discipline_tag'] = d
        q['physician_task'] = t
        sysc[s] += 1
        discc[d] += 1
        taskc[t] += 1
        if s == 'Multisystem Processes & Disorders':
            unmatched += 1

    print('Systems:')
    for k, v in sysc.most_common():
        print(f'  {v:4d}  {k}')
    print('Disciplines:')
    for k, v in discc.most_common():
        print(f'  {v:4d}  {k}')
    print('Physician tasks:')
    for k, v in taskc.most_common():
        print(f'  {v:4d}  {k}')
    print('fallback to Multisystem:', unmatched)

    if not args.dry_run:
        with open(PATH, 'w', encoding='utf-8') as f:
            for q in rows:
                f.write(json.dumps(q, ensure_ascii=False) + '\n')
        print('wrote', PATH)
    else:
        print('dry run — no changes')


if __name__ == '__main__':
    main()
