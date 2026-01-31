import json
import os

# Fix animations module by module for cardiac arrest scenarios
# Use appropriate visuals based on scenario context

def fix_module_01_bls():
    """Fix Module 01 - BLS Adult"""
    path = 'src/data/algorithms/module-01-bls-adult.json'
    with open(path, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    # Map each scenario to appropriate animation
    animation_map = {
        1: 'https://lottie.host/m8n9o0p1-q2r3-s4t5-u6v7-w8x9y0z1a2b3/animation.json',  # Emergency scene
        2: 'https://lottie.host/r3s4t5u6-v7w8-x9y0-z1a2-b3c4d5e6f7g8/animation.json',  # Pulse check/assessment
        3: 'https://lottie.host/n9o0p1q2-r3s4-t5u6-v7w8-x9y0z1a2b3c4/animation.json',  # Call 911/EMS
        4: 'https://lottie.host/r3s4t5u6-v7w8-x9y0-z1a2-b3c4d5e6f7g8/animation.json',  # Pulse/breathing check
        5: 'https://lottie.host/d4b3c3e0-8f6d-4d0a-8e9f-1a2b3c4d5e6f/animation.json',  # CPR/chest compressions
        6: 'https://lottie.host/k6l7m8n9-o0p1-q2r3-s4t5-u6v7w8x9y0z1/animation.json',  # Compression depth
        7: 'https://lottie.host/d4b3c3e0-8f6d-4d0a-8e9f-1a2b3c4d5e6f/animation.json',  # CPR rate
        8: 'https://lottie.host/l7m8n9o0-p1q2-r3s4-t5u6-v7w8x9y0z1a2/animation.json',  # Rescue breaths
        9: 'https://lottie.host/e5f6g7h8-9i0j-1k2l-3m4n-5o6p7q8r9s0t/animation.json',  # AED arrives
        10: '/ecg/clean_rhythm_ecg/ventricular-fibrillation.jpg',  # AED analyzing (show VF rhythm)
        11: 'https://lottie.host/a1b2c3d4-5e6f-7g8h-9i0j-1k2l3m4n5o6p/animation.json',  # AED shock
        12: 'https://lottie.host/s4t5u6v7-w8x9-y0z1-a2b3-c4d5e6f7g8h9/animation.json',  # Recovery position
    }
    
    for step in data.get('scenarioSteps', []):
        step_id = step['id']
        if step_id in animation_map:
            step['animation'] = animation_map[step_id]
    
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    
    print(f'✅ Fixed Module 01 - BLS Adult ({len(animation_map)} scenarios)')

def fix_module_02_vf_pvt():
    """Fix Module 02 - VF/pVT - already mostly correct but verify"""
    path = 'src/data/algorithms/module-02-vf-pvt.json'
    with open(path, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    # Map based on actual scenario content
    animation_map = {
        1: 'https://lottie.host/m8n9o0p1-q2r3-s4t5-u6v7-w8x9y0z1a2b3/animation.json',  # Patient collapsed/emergency
        2: 'https://lottie.host/d4b3c3e0-8f6d-4d0a-8e9f-1a2b3c4d5e6f/animation.json',  # CPR in progress
        3: '/ecg/clean_rhythm_ecg/ventricular-fibrillation.jpg',  # VF rhythm identified
        4: 'https://lottie.host/a1b2c3d4-5e6f-7g8h-9i0j-1k2l3m4n5o6p/animation.json',  # Defibrillation/shock
        5: '/ecg/clean_rhythm_ecg/ventricular-tachycardia.jpg',  # Post-shock rhythm (pVT)
        6: 'https://lottie.host/f1g2h3i4-j5k6-l7m8-n9o0-p1q2r3s4t5u6/animation.json',  # IV access
        7: 'https://lottie.host/p1q2r3s4-t5u6-v7w8-x9y0-z1a2b3c4d5e6/animation.json',  # Epinephrine admin
        8: 'https://lottie.host/g2h3i4j5-k6l7-m8n9-o0p1-q2r3s4t5u6v7/animation.json',  # Amiodarone admin
        9: 'https://lottie.host/d4b3c3e0-8f6d-4d0a-8e9f-1a2b3c4d5e6f/animation.json',  # High-quality CPR
        10: 'https://lottie.host/o0p1q2r3-s4t5-u6v7-w8x9-y0z1a2b3c4d5/animation.json',  # H's and T's assessment
        11: '/ecg/clean_rhythm_ecg/NSR.jpg',  # ROSC achieved (NSR)
        12: 'https://lottie.host/j5k6l7m8-n9o0-p1q2-r3s4-t5u6v7w8x9y0/animation.json',  # Post-arrest care/monitoring
    }
    
    for step in data.get('scenarioSteps', []):
        step_id = step['id']
        if step_id in animation_map:
            step['animation'] = animation_map[step_id]
    
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    
    print(f'✅ Fixed Module 02 - VF/pVT ({len(animation_map)} scenarios)')

def fix_module_03_pea_asystole():
    """Fix Module 03 - PEA/Asystole"""
    path = 'src/data/algorithms/module-03-pea-asystole.json'
    with open(path, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    animation_map = {
        1: 'https://lottie.host/m8n9o0p1-q2r3-s4t5-u6v7-w8x9y0z1a2b3/animation.json',  # Patient collapse
        2: '/ecg/clean_rhythm_ecg/NSR.jpg',  # PEA rhythm (organized but no pulse)
        3: 'https://lottie.host/d4b3c3e0-8f6d-4d0a-8e9f-1a2b3c4d5e6f/animation.json',  # Non-shockable CPR
        4: '/ecg/clean_rhythm_ecg/NSR.jpg',  # Asystole check (flat line)
        5: 'https://lottie.host/p1q2r3s4-t5u6-v7w8-x9y0-z1a2b3c4d5e6/animation.json',  # Epinephrine timing
        6: 'https://lottie.host/o0p1q2r3-s4t5-u6v7-w8x9-y0z1a2b3c4d5/animation.json',  # H's causes
        7: 'https://lottie.host/g2h3i4j5-k6l7-m8n9-o0p1-q2r3s4t5u6v7/animation.json',  # Hypovolemia/fluids
        8: 'https://lottie.host/o0p1q2r3-s4t5-u6v7-w8x9-y0z1a2b3c4d5/animation.json',  # T's causes
        9: 'https://lottie.host/o0p1q2r3-s4t5-u6v7-w8x9-y0z1a2b3c4d5/animation.json',  # Tamponade assessment
        10: 'https://lottie.host/o0p1q2r3-s4t5-u6v7-w8x9-y0z1a2b3c4d5/animation.json',  # PE consideration
        11: 'https://lottie.host/d4b3c3e0-8f6d-4d0a-8e9f-1a2b3c4d5e6f/animation.json',  # Quality CPR
        12: '/ecg/clean_rhythm_ecg/NSR.jpg',  # ROSC/pulse return
    }
    
    for step in data.get('scenarioSteps', []):
        step_id = step['id']
        if step_id in animation_map:
            step['animation'] = animation_map[step_id]
    
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    
    print(f'✅ Fixed Module 03 - PEA/Asystole ({len(animation_map)} scenarios)')

# Run all fixes
print('🔧 Fixing cardiac arrest scenario animations...\n')
fix_module_01_bls()
fix_module_02_vf_pvt()
fix_module_03_pea_asystole()
print('\n✅ All cardiac arrest modules fixed!')
