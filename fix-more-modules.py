import json
import os

def fix_module_04_bradycardia():
    """Fix Module 04 - Bradycardia (keep AV block images for rhythm, Lottie for procedures)"""
    path = 'src/data/algorithms/module-04-bradycardia.json'
    with open(path, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    animation_map = {
        1: '/ecg/clean_rhythm_ecg/First-degree-av-block.jpg',  # Bradycardia rhythm
        2: 'https://lottie.host/q2r3s4t5-u6v7-w8x9-y0z1-a2b3c4d5e6f7/animation.json',  # Symptomatic assessment
        3: 'https://lottie.host/g2h3i4j5-k6l7-m8n9-o0p1-q2r3s4t5u6v7/animation.json',  # Atropine admin
        4: '/ecg/clean_rhythm_ecg/second-degree-av-block-21.jpg',  # Still bradycardic
        5: 'https://lottie.host/o0p1q2r3-s4t5-u6v7-w8x9-y0z1a2b3c4d5/animation.json',  # TCP setup/pacing
        6: 'https://lottie.host/g2h3i4j5-k6l7-m8n9-o0p1-q2r3s4t5u6v7/animation.json',  # Chronotropic infusion
        7: 'https://lottie.host/p1q2r3s4-t5u6-v7w8-x9y0-z1a2b3c4d5e6/animation.json',  # Epi infusion
        8: '/ecg/clean_rhythm_ecg/second-degree-av-block-21.jpg',  # Mobitz II rhythm
        9: '/ecg/clean_rhythm_ecg/Third-degree-av-block.jpg',  # Complete heart block
        10: '/ecg/clean_rhythm_ecg/NSR.jpg',  # Stabilized
    }
    
    for step in data.get('scenarioSteps', []):
        step_id = step['id']
        if step_id in animation_map:
            step['animation'] = animation_map[step_id]
    
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    
    print(f'✅ Fixed Module 04 - Bradycardia ({len(animation_map)} scenarios)')

def fix_module_05_tachycardia():
    """Fix Module 05 - Tachycardia"""
    path = 'src/data/algorithms/module-05-tachycardia.json'
    with open(path, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    animation_map = {
        1: '/ecg/clean_rhythm_ecg/svt.jpg',  # Tachycardia rhythm
        2: 'https://lottie.host/q2r3s4t5-u6v7-w8x9-y0z1-a2b3c4d5e6f7/animation.json',  # Unstable signs assessment
        3: 'https://lottie.host/a1b2c3d4-5e6f-7g8h-9i0j-1k2l3m4n5o6p/animation.json',  # Synchronized cardioversion
        4: '/ecg/clean_rhythm_ecg/svt.jpg',  # Narrow complex tachy
        5: '/ecg/clean_rhythm_ecg/NSR.jpg',  # Post cardioversion sinus
        6: 'https://lottie.host/q2r3s4t5-u6v7-w8x9-y0z1-a2b3c4d5e6f7/animation.json',  # Stable patient assessment
        7: '/ecg/clean_rhythm_ecg/svt.jpg',  # SVT rhythm
        8: 'https://lottie.host/g2h3i4j5-k6l7-m8n9-o0p1-q2r3s4t5u6v7/animation.json',  # Adenosine admin
        9: '/ecg/clean_rhythm_ecg/NSR.jpg',  # Adenosine conversion
        10: '/ecg/clean_rhythm_ecg/a-fib.jpg',  # Atrial fib rhythm
        11: '/ecg/clean_rhythm_ecg/ventricular-tachycardia.jpg',  # Wide complex VT
        12: '/ecg/clean_rhythm_ecg/ventricular-tachycardia.jpg',  # Stable VT
    }
    
    for step in data.get('scenarioSteps', []):
        step_id = step['id']
        if step_id in animation_map:
            step['animation'] = animation_map[step_id]
    
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    
    print(f'✅ Fixed Module 05 - Tachycardia ({len(animation_map)} scenarios)')

def fix_module_20_torsades():
    """Fix Module 20 - Torsades"""
    path = 'src/data/algorithms/module-20-torsades.json'
    with open(path, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    animation_map = {
        1: '/ecg/clean_rhythm_ecg/torsades-de-pointes.jpg',  # Torsades rhythm
        2: '/ecg/clean_rhythm_ecg/torsades-de-pointes.jpg',  # Prolonged QT
        3: 'https://lottie.host/r3s4t5u6-v7w8-x9y0-z1a2-b3c4d5e6f7g8/animation.json',  # Pulse check
        4: 'https://lottie.host/a1b2c3d4-5e6f-7g8h-9i0j-1k2l3m4n5o6p/animation.json',  # Defibrillate pulseless
        5: 'https://lottie.host/g2h3i4j5-k6l7-m8n9-o0p1-q2r3s4t5u6v7/animation.json',  # Magnesium IV
        6: 'https://lottie.host/g2h3i4j5-k6l7-m8n9-o0p1-q2r3s4t5u6v7/animation.json',  # Mg despite normal level
        7: 'https://lottie.host/g2h3i4j5-k6l7-m8n9-o0p1-q2r3s4t5u6v7/animation.json',  # QT drugs review
        8: 'https://lottie.host/g2h3i4j5-k6l7-m8n9-o0p1-q2r3s4t5u6v7/animation.json',  # K+ correction
        9: 'https://lottie.host/o0p1q2r3-s4t5-u6v7-w8x9-y0z1a2b3c4d5/animation.json',  # Overdrive pacing
        10: 'https://lottie.host/g2h3i4j5-k6l7-m8n9-o0p1-q2r3s4t5u6v7/animation.json',  # Avoid amiodarone
    }
    
    for step in data.get('scenarioSteps', []):
        step_id = step['id']
        if step_id in animation_map:
            step['animation'] = animation_map[step_id]
    
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    
    print(f'✅ Fixed Module 20 - Torsades ({len(animation_map)} scenarios)')

# Run all fixes
print('🔧 Fixing additional modules...\n')
fix_module_04_bradycardia()
fix_module_05_tachycardia()
fix_module_20_torsades()
print('\n✅ Additional modules fixed!')
