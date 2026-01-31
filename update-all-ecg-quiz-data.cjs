const fs = require('fs');
const path = require('path');

console.log('🔄 Updating ALL quiz data files with Firebase URLs...\n');

// Files to update
const filesToUpdate = [
  'src/data/simpleEventsData.ts',
  'src/data/simpleEventsData.js',
  'src/data/ecg-flash-mode-quizzes.ts',
  'src/data/ecg-quizzes-25.json',
  'src/data/ecg-quizzes-25.ts',
  'src/data/ecg-quizzes-26-50.json',
  'src/data/ecg-quizzes-26-50.ts',
  'src/data/localEventsData.ts',
  'src/data/videoQuizModules.ts'
];

// The complete migration mapping
const mapping = {
  "/ecg/medical_accurate/normal_75bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236885674_normal_75bpm.png?alt=media&token=25c09535-f60b-4323-8ba3-a565a5ecd338",
  "/ecg/medical_accurate/normal_sinus_60bpm_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236889157_normal_sinus_60bpm_1.png?alt=media&token=e5bb22c3-c3ff-4abd-bd8a-c42ceb4225f6",
  "/ecg/medical_accurate/normal_sinus_75bpm_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236891824_normal_sinus_75bpm_2.png?alt=media&token=63799ad3-d3a6-47da-ad27-5b4be8703504",
  "/ecg/medical_accurate/normal_sinus_85bpm_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236894776_normal_sinus_85bpm_3.png?alt=media&token=d6fe1e0c-9a1b-4ede-908c-f038c3c5ae59",
  "/ecg/medical_accurate/normal_sinus_95bpm_4.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236898429_normal_sinus_95bpm_4.png?alt=media&token=08e28693-b4ca-4cd3-8313-239a1fbd0db1",
  "/ecg/medical_accurate/normal_sinus_100bpm_5.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236901176_normal_sinus_100bpm_5.png?alt=media&token=3f1519b0-ff70-4fb1-9b8d-633d676c80fc",
  "/ecg/medical_accurate/normal_60bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236903840_normal_60bpm.png?alt=media&token=967bc611-cdbf-4314-a260-ea37d2c87ee6",
  "/ecg/medical_accurate/normal_70bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236906074_normal_70bpm.png?alt=media&token=f858cbce-c807-4cfe-b64a-0cb22b6c10be",
  "/ecg/medical_accurate/normal_80bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236908290_normal_80bpm.png?alt=media&token=114c3541-2c8a-4d6d-9852-32efce922a50",
  "/ecg/medical_accurate/normal_90bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236910557_normal_90bpm.png?alt=media&token=e0106d24-bc0e-45f3-b32f-ca93e6fd2628",
  "/ecg/medical_accurate/normal_100bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236913057_normal_100bpm.png?alt=media&token=58811600-a488-4bca-8d9d-43a01fd09588",
  "/ecg/medical_accurate/bradycardia_35bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236915919_bradycardia_35bpm.png?alt=media&token=27ac6beb-8bd2-4c7c-9222-0e2866971558",
  "/ecg/medical_accurate/bradycardia_35bpm_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236918491_bradycardia_35bpm_1.png?alt=media&token=0e3fcf1d-d5a1-48d5-b08d-c5842d1002ce",
  "/ecg/medical_accurate/bradycardia_40bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236921135_bradycardia_40bpm.png?alt=media&token=e19ee673-1c17-49e7-bfd2-ef23feee89fb",
  "/ecg/medical_accurate/bradycardia_42bpm_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236923591_bradycardia_42bpm_2.png?alt=media&token=24df6fb3-b54c-4027-8038-fa0ac5176dc9",
  "/ecg/medical_accurate/bradycardia_45bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236926022_bradycardia_45bpm.png?alt=media&token=a16b03ff-4979-4e5b-becd-0af7090a7f41",
  "/ecg/medical_accurate/bradycardia_48bpm_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236928326_bradycardia_48bpm_3.png?alt=media&token=9df6f2c9-a8cf-4b5b-8f3c-b98de6661e5e",
  "/ecg/medical_accurate/bradycardia_50bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236930771_bradycardia_50bpm.png?alt=media&token=30ce9d67-3b2c-45b8-bbdb-50ff8e8422a8",
  "/ecg/medical_accurate/bradycardia_52bpm_4.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236933038_bradycardia_52bpm_4.png?alt=media&token=36bf5a52-eae3-4702-b663-4084fd429bcc",
  "/ecg/medical_accurate/bradycardia_55bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236935314_bradycardia_55bpm.png?alt=media&token=15ec0135-494f-480a-a86a-2a2219388232",
  "/ecg/medical_accurate/bradycardia_55bpm_5.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236937622_bradycardia_55bpm_5.png?alt=media&token=fa8afd91-bc47-4977-a981-1dce4e4b30cc",
  "/ecg/medical_accurate/tachycardia_105bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236939858_tachycardia_105bpm.png?alt=media&token=d8f1eb08-ada4-47da-b6a7-81ac653faada",
  "/ecg/medical_accurate/tachycardia_105bpm_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236942060_tachycardia_105bpm_1.png?alt=media&token=761c120e-602d-433c-9127-dc43568312e2",
  "/ecg/medical_accurate/tachycardia_110bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236944641_tachycardia_110bpm.png?alt=media&token=6c62b840-8125-4d9b-bc9f-010693c8e542",
  "/ecg/medical_accurate/tachycardia_115bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236946793_tachycardia_115bpm.png?alt=media&token=b8d621b1-4185-47a1-929c-50ba54c9ff1c",
  "/ecg/medical_accurate/tachycardia_115bpm_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236949626_tachycardia_115bpm_2.png?alt=media&token=d78f519a-6811-4d68-a9d7-f57cf70cac47",
  "/ecg/medical_accurate/tachycardia_125bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236951842_tachycardia_125bpm.png?alt=media&token=c92a11db-b615-46b8-b502-8915a5b08c0f",
  "/ecg/medical_accurate/tachycardia_125bpm_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236954061_tachycardia_125bpm_3.png?alt=media&token=7b8aa251-25ee-41ee-b350-63f5cb12031c",
  "/ecg/medical_accurate/tachycardia_130bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236956325_tachycardia_130bpm.png?alt=media&token=15e8788a-395b-4bd7-837e-a88e5886bde6",
  "/ecg/medical_accurate/tachycardia_135bpm_4.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236958594_tachycardia_135bpm_4.png?alt=media&token=ed5567aa-dd31-4c46-b7fd-55d85f7902b8",
  "/ecg/medical_accurate/tachycardia_140bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236960860_tachycardia_140bpm.png?alt=media&token=b3110d14-e77e-4e96-985e-7179e4115180",
  "/ecg/medical_accurate/tachycardia_145bpm_5.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236963163_tachycardia_145bpm_5.png?alt=media&token=de352564-5f36-4e43-a6c0-6f0e3cde5c77",
  "/ecg/medical_accurate/tachycardia_150bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236965364_tachycardia_150bpm.png?alt=media&token=0833a663-7075-40a3-b27b-d5af8c5a0886",
  "/ecg/medical_accurate/tachycardia_155bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236967646_tachycardia_155bpm.png?alt=media&token=d77af0e2-9a2f-4ce8-a220-544873293c1e",
  "/ecg/medical_accurate/tachycardia_155bpm_6.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236969924_tachycardia_155bpm_6.png?alt=media&token=d13126ba-8033-4d2f-a893-2959a1a11ea8",
  "/ecg/medical_accurate/tachycardia_165bpm_7.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236972164_tachycardia_165bpm_7.png?alt=media&token=2b8c2750-7cbf-411f-8d00-42aa3babf204",
  "/ecg/medical_accurate/atrial_fibrillation_70bpm_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236975116_atrial_fibrillation_70bpm_1.png?alt=media&token=b5370920-7a84-4899-afa7-f7efc4425e98",
  "/ecg/medical_accurate/atrial_fibrillation_85bpm_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236977377_atrial_fibrillation_85bpm_2.png?alt=media&token=0c998163-c320-436e-9f24-af0b7cdcca93",
  "/ecg/medical_accurate/atrial_fibrillation_95bpm_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236979575_atrial_fibrillation_95bpm_3.png?alt=media&token=1543086e-97c9-4a43-b93e-4e67e02719cd",
  "/ecg/medical_accurate/atrial_fibrillation_110bpm_4.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236981812_atrial_fibrillation_110bpm_4.png?alt=media&token=92132ad8-6069-4faf-8412-ad4b5193e4df",
  "/ecg/medical_accurate/atrial_fibrillation_120bpm_5.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236984077_atrial_fibrillation_120bpm_5.png?alt=media&token=682f70d3-9ce9-433f-8785-cf84653f7879",
  "/ecg/medical_accurate/atrial_fibrillation_130bpm_6.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236986251_atrial_fibrillation_130bpm_6.png?alt=media&token=8183966a-2aa4-490d-a9bd-8e1a77c1d0fa",
  "/ecg/medical_accurate/atrial_fibrillation_140bpm_7.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236988556_atrial_fibrillation_140bpm_7.png?alt=media&token=14c5a44f-ce28-4c71-b596-9f5c0303929b",
  "/ecg/medical_accurate/ventricular_tachycardia_120bpm_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236990765_ventricular_tachycardia_120bpm_1.png?alt=media&token=1e4bb734-a3e2-4bfa-afe4-b16f61963bba",
  "/ecg/medical_accurate/ventricular_tachycardia_140bpm_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236993044_ventricular_tachycardia_140bpm_2.png?alt=media&token=a1e61524-8c8d-40cd-b2d8-e65c0a59c2c3",
  "/ecg/medical_accurate/ventricular_tachycardia_160bpm_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236995232_ventricular_tachycardia_160bpm_3.png?alt=media&token=3e14f5e5-e6ea-402a-a1d5-e2bcd942f62c",
  "/ecg/medical_accurate/ventricular_tachycardia_180bpm_4.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236997444_ventricular_tachycardia_180bpm_4.png?alt=media&token=fc5f1524-b2d8-4c32-9b2e-ad79b8c34bdc",
  "/ecg/medical_accurate/ventricular_tachycardia_200bpm_5.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236999601_ventricular_tachycardia_200bpm_5.png?alt=media&token=a66d0ded-f8df-4d45-8e6c-f8abf899ed1e",
  "/ecg/medical_accurate/vtach_120bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237001802_vtach_120bpm.png?alt=media&token=bd9ec04d-1aed-4b08-b8f8-e6f20cd52ec0",
  "/ecg/medical_accurate/vtach_140bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237004075_vtach_140bpm.png?alt=media&token=19ce7dc2-3bcf-4c55-a0b2-2a8dc1e62beb",
  "/ecg/medical_accurate/vtach_160bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237006290_vtach_160bpm.png?alt=media&token=c39ebfbd-c38e-442b-9ac3-23a56bb35e5b",
  "/ecg/medical_accurate/vtach_180bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237008546_vtach_180bpm.png?alt=media&token=6ddc78ed-bc83-4c7a-8a46-8330fc98b574",
  "/ecg/medical_accurate/vtach_200bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237010789_vtach_200bpm.png?alt=media&token=5e85b5d3-c7d3-40c7-96e1-a9ea0fb50e60",
  "/ecg/medical_accurate/lbbb_normal_rate_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237012978_lbbb_normal_rate_1.png?alt=media&token=b05c0c9f-f38c-4f3f-9a0d-bf88cf9c7b2e",
  "/ecg/medical_accurate/lbbb_fast_rate_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237015257_lbbb_fast_rate_2.png?alt=media&token=d80f84ca-9e01-472b-b25f-3c5cf0a15ff5",
  "/ecg/medical_accurate/lbbb_slow_rate_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237017547_lbbb_slow_rate_3.png?alt=media&token=3ec80ae0-0a64-46c5-a17a-d1d30ff8bb9c",
  "/ecg/medical_accurate/lbbb_typical_4.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237019819_lbbb_typical_4.png?alt=media&token=53393c3e-9c14-4993-ac4a-d68e69d67f27",
  "/ecg/medical_accurate/lbbb_variant_5.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237022065_lbbb_variant_5.png?alt=media&token=db5f1e55-d913-4e57-9e4e-ee4c1d95d10c",
  "/ecg/medical_accurate/rbbb_normal_rate_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237024320_rbbb_normal_rate_1.png?alt=media&token=28da0b68-7ac3-407b-82a4-f067e3a32f79",
  "/ecg/medical_accurate/rbbb_fast_rate_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237026561_rbbb_fast_rate_2.png?alt=media&token=e3ed88e7-40c2-4e93-951d-06aa87f88b27",
  "/ecg/medical_accurate/rbbb_slow_rate_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237028734_rbbb_slow_rate_3.png?alt=media&token=0e5be7f6-abfd-4e62-9e48-a49cf9aca71e",
  "/ecg/medical_accurate/rbbb_typical_4.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237030971_rbbb_typical_4.png?alt=media&token=fc3f86c4-b9ea-4b79-8c5a-71d25be32a50",
  "/ecg/medical_accurate/rbbb_variant_5.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237033174_rbbb_variant_5.png?alt=media&token=6cad4a98-6868-4c8d-af68-34cf02fb0cf2",
  "/ecg/medical_accurate/rbbb_incomplete_6.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237035406_rbbb_incomplete_6.png?alt=media&token=b7e73c20-ff97-441e-b84e-ff353e5aff0f",
  "/ecg/medical_accurate/1st_degree_av_block_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237037648_1st_degree_av_block_1.png?alt=media&token=21c40f9d-0bf7-4dd0-9c83-3e0e5d0eeb6a",
  "/ecg/medical_accurate/2nd_degree_av_block_type1_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237039889_2nd_degree_av_block_type1_2.png?alt=media&token=e6b86dac-4fc9-46c9-89cd-f9a21e25e8dd",
  "/ecg/medical_accurate/2nd_degree_av_block_type2_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237042104_2nd_degree_av_block_type2_3.png?alt=media&token=f93cbf41-7c62-43bc-90c7-75e00e08e21f",
  "/ecg/medical_accurate/3rd_degree_av_block_4.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237044355_3rd_degree_av_block_4.png?alt=media&token=a1e02e18-c68a-44a8-b51f-ba2aece0d4b6",
  "/ecg/medical_accurate/complete_heart_block_5.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237046596_complete_heart_block_5.png?alt=media&token=05c0e85f-be3b-461c-bce2-e30b0abb7e04",
  "/ecg/medical_accurate/long_qt_syndrome_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237048794_long_qt_syndrome_1.png?alt=media&token=d5e83e3d-af94-4f2d-99ba-b63ba5d835a1",
  "/ecg/medical_accurate/short_qt_syndrome_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237051041_short_qt_syndrome_2.png?alt=media&token=62c5d5e9-2f5c-49f1-b46f-83ab5f5b83c1",
  "/ecg/medical_accurate/brugada_pattern_type1_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237053260_brugada_pattern_type1_3.png?alt=media&token=bf01c0f9-acda-4e64-b4e1-8cdf5b72cddc",
  "/ecg/medical_accurate/brugada_pattern_type2_4.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237055511_brugada_pattern_type2_4.png?alt=media&token=76fb0afc-38d5-40c7-9c56-74e5bb26ad74",
  "/ecg/medical_accurate/wolff_parkinson_white_5.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237057787_wolff_parkinson_white_5.png?alt=media&token=c0c1d50d-9b0b-4d1c-9db7-ae98bd18a8a4",
  "/ecg/medical_accurate/wpw_delta_wave_6.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237060019_wpw_delta_wave_6.png?alt=media&token=f90c867c-9d04-4e32-a450-2c800e77d4fa",
  "/ecg/medical_accurate/hyperkalemia_mild_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237062244_hyperkalemia_mild_1.png?alt=media&token=d22bfb5e-6fc4-47af-805c-76ae8f45fb15",
  "/ecg/medical_accurate/hyperkalemia_severe_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237064503_hyperkalemia_severe_2.png?alt=media&token=56b95b3d-3ea4-4a4e-91c1-35fa2f8f5ae5",
  "/ecg/medical_accurate/hypokalemia_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237066764_hypokalemia_3.png?alt=media&token=6b6f4beb-7d56-4bc8-bc7c-8b55a56c91e6",
  "/ecg/medical_accurate/supraventricular_tachycardia_180bpm_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237068817_supraventricular_tachycardia_180bpm_2.png?alt=media&token=d33383aa-cf97-4e2a-940a-76b0612d4f29",
  "/ecg/MI_ecg_database/MI_anterior_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237131059_MI_anterior_1.png?alt=media&token=b7c75e50-3f95-4a7d-9740-bfeb25f3aff1",
  "/ecg/MI_ecg_database/MI_anterior_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237133353_MI_anterior_2.png?alt=media&token=f0ca37be-5f5c-481f-b073-73b1d67d2a4f",
  "/ecg/MI_ecg_database/MI_anterior_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237135604_MI_anterior_3.png?alt=media&token=ad2fe44f-a22f-443f-8b3a-33f1332cd1b0",
  "/ecg/MI_ecg_database/MI_anterior_4.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237137843_MI_anterior_4.png?alt=media&token=99b0cec2-32d7-466c-8eea-cee8b9f53b2b",
  "/ecg/MI_ecg_database/MI_anterior_5.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237140181_MI_anterior_5.png?alt=media&token=38a59ac3-5b56-4e60-8c13-8e2bd7dd734c",
  "/ecg/MI_ecg_database/MI_inferior_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237142357_MI_inferior_1.png?alt=media&token=16b43cbb-9989-4c7b-8dbc-b99b37e81e37",
  "/ecg/MI_ecg_database/MI_inferior_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237144625_MI_inferior_2.png?alt=media&token=e9a38d2f-5b21-476f-9fba-59f52dc9dce9",
  "/ecg/MI_ecg_database/MI_inferior_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237146930_MI_inferior_3.png?alt=media&token=2a6e00e2-9e85-42e5-b73c-7f12b7e8aa37",
  "/ecg/MI_ecg_database/MI_inferior_4.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237149197_MI_inferior_4.png?alt=media&token=6ee28f69-6c5f-4e86-9aaf-b2aac7e6ae05",
  "/ecg/MI_ecg_database/MI_inferior_5.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237151446_MI_inferior_5.png?alt=media&token=a0a3e854-4cbe-40db-a9aa-6ec9f8a30ae8",
  "/ecg/MI_ecg_database/MI_lateral_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237153663_MI_lateral_1.png?alt=media&token=cdf0d8d0-c02a-45be-b45d-d69d6f3e7e8a",
  "/ecg/MI_ecg_database/MI_lateral_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237155918_MI_lateral_2.png?alt=media&token=afa820e8-b03b-4654-ac70-2b8264c14343",
  "/ecg/MI_ecg_database/MI_lateral_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237158174_MI_lateral_3.png?alt=media&token=8a1ed4cd-42bb-4c6e-a52f-4a8fc5c31d0c",
  "/ecg/MI_ecg_database/MI_lateral_4.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237160455_MI_lateral_4.png?alt=media&token=cee60a4e-d57a-4999-85f8-29c2fcc29edf",
  "/ecg/MI_ecg_database/MI_lateral_5.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237162686_MI_lateral_5.png?alt=media&token=0c17a2a1-9efa-44ce-bcb0-69f80c82f2e6",
  "/ecg/MI_ecg_database/MI_posterior_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237164934_MI_posterior_1.png?alt=media&token=c3ac69a6-e8f0-498d-8be6-9c8ee19f6a87",
  "/ecg/MI_ecg_database/MI_posterior_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237167440_MI_posterior_2.png?alt=media&token=b41b85ea-4c3c-415e-b6eb-7a50e16697cd",
  "/ecg/MI_ecg_database/MI_septal_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237080959_MI_septal_1.png?alt=media&token=d74e9de9-b976-4a2b-8d21-32c23d823bb1",
  "/ecg/MI_ecg_database/MI_septal_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237083312_MI_septal_2.png?alt=media&token=cf15bd87-5f97-45c6-b05f-38e85e0330b2",
  "/ecg/MI_ecg_database/MI_septal_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237085637_MI_septal_3.png?alt=media&token=42b4d21f-6a23-42ee-a51c-7a1f6ca5e1f1",
  "/ecg/MI_ecg_database/MI_septal_4.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237087913_MI_septal_4.png?alt=media&token=abbc54eb-01e2-45ca-9868-46b8fe4dc1c7",
  "/ecg/MI_ecg_database/MI_septal_5.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237090165_MI_septal_5.png?alt=media&token=c68a3df7-da93-4e79-8b17-cfc2c6fc696e",
  "/ecg/MI_ecg_database/MI_anteroseptal_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237092409_MI_anteroseptal_1.png?alt=media&token=7e831cf9-fcb6-499c-97e5-8e88e4c4df1d",
  "/ecg/MI_ecg_database/MI_anteroseptal_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237094755_MI_anteroseptal_2.png?alt=media&token=dfc7ee1d-ad5f-4ffe-bf73-68c65ab0f89e",
  "/ecg/MI_ecg_database/MI_anteroseptal_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237097015_MI_anteroseptal_3.png?alt=media&token=85e38b1d-6a7e-4ea9-8a01-23ba9df56a22",
  "/ecg/MI_ecg_database/MI_anteroseptal_4.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237099270_MI_anteroseptal_4.png?alt=media&token=5bc46e5b-8ea8-44a0-b820-e6fded35e3d6",
  "/ecg/MI_ecg_database/MI_anteroseptal_5.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237101556_MI_anteroseptal_5.png?alt=media&token=a77dffd9-72cd-463e-9ac7-3e57f8a49cfd",
  "/ecg/MI_ecg_database/MI_anterolateral_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237103790_MI_anterolateral_1.png?alt=media&token=b5d06c1c-e1f8-4d57-bdb4-94cd3e1dd29a",
  "/ecg/MI_ecg_database/MI_anterolateral_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237106038_MI_anterolateral_2.png?alt=media&token=fdb90fc1-1a99-42f7-a2f5-ea5636b125dc",
  "/ecg/MI_ecg_database/MI_anterolateral_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237108308_MI_anterolateral_3.png?alt=media&token=e7e1ac2a-da2d-440a-8bef-c95aa77afd84",
  "/ecg/MI_ecg_database/MI_extensive_anterior_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237110574_MI_extensive_anterior_1.png?alt=media&token=21c3b7aa-b2a6-4f23-8f35-07caad0f7e4f",
  "/ecg/MI_ecg_database/MI_extensive_anterior_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237112834_MI_extensive_anterior_2.png?alt=media&token=4f5ecaba-baf3-4166-9a74-be3e34cc83fd",
  "/ecg/MI_ecg_database/MI_extensive_anterior_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237115100_MI_extensive_anterior_3.png?alt=media&token=0db34e8f-b8e3-47e5-9f7e-af38b28ac997"
};

let totalReplacements = 0;
const filesUpdated = [];

// Process each file
filesToUpdate.forEach(filePath => {
  const fullPath = path.join(__dirname, filePath);
  
  // Check if file exists
  if (!fs.existsSync(fullPath)) {
    console.log(`⚠️  Skipping ${filePath} - file not found`);
    return;
  }

  console.log(`\n📝 Processing ${filePath}...`);
  
  // Read file content
  let content = fs.readFileSync(fullPath, 'utf8');
  let fileReplacements = 0;
  
  // Replace each local path with Firebase URL
  Object.entries(mapping).forEach(([oldPath, firebaseUrl]) => {
    const escapedOldPath = oldPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    
    // Try different quote styles
    const patterns = [
      new RegExp(`'${escapedOldPath}'`, 'g'),
      new RegExp(`"${escapedOldPath}"`, 'g'),
      new RegExp(`\`${escapedOldPath}\``, 'g')
    ];
    
    patterns.forEach(pattern => {
      const matches = content.match(pattern);
      if (matches) {
        const quote = pattern.source.charAt(0);
        content = content.replace(pattern, `${quote}${firebaseUrl}${quote}`);
        fileReplacements += matches.length;
      }
    });
  });
  
  if (fileReplacements > 0) {
    // Write updated content back to file
    fs.writeFileSync(fullPath, content, 'utf8');
    console.log(`✅ Updated ${filePath} - ${fileReplacements} replacements`);
    filesUpdated.push(filePath);
    totalReplacements += fileReplacements;
  } else {
    console.log(`ℹ️  No changes needed in ${filePath}`);
  }
});

console.log('\n' + '='.repeat(60));
console.log('📊 Update Summary:');
console.log('='.repeat(60));
console.log(`Total files processed: ${filesToUpdate.length}`);
console.log(`Files updated: ${filesUpdated.length}`);
console.log(`Total replacements: ${totalReplacements}`);
console.log('\n✅ Quiz data migration complete!');

if (filesUpdated.length > 0) {
  console.log('\n📂 Updated files:');
  filesUpdated.forEach(file => console.log(`   - ${file}`));
}
