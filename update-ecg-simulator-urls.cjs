const fs = require('fs');
const path = require('path');

console.log('🔄 Updating ECGSimulator.tsx with Firebase URLs...\n');

// The migration mapping provided by user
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
  "/ecg/medical_accurate/atrial_fibrillation_150bpm_8.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236990763_atrial_fibrillation_150bpm_8.png?alt=media&token=69a88d63-9260-45fd-b927-281bdd52c007",
  "/ecg/medical_accurate/ventricular_tachycardia_150bpm_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236993023_ventricular_tachycardia_150bpm_1.png?alt=media&token=5443fd88-992b-4d4e-a63e-d7899428bddb",
  "/ecg/medical_accurate/ventricular_tachycardia_165bpm_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236995263_ventricular_tachycardia_165bpm_2.png?alt=media&token=a03e8633-23f8-4e9f-9e64-80a6c55a083f",
  "/ecg/medical_accurate/ventricular_tachycardia_180bpm_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236997578_ventricular_tachycardia_180bpm_3.png?alt=media&token=f249bcf9-6365-49bd-b4d0-4bab00d8019a",
  "/ecg/medical_accurate/ventricular_tachycardia_195bpm_4.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762236999812_ventricular_tachycardia_195bpm_4.png?alt=media&token=786d1de7-4012-423c-8f95-4955e93c64a9",
  "/ecg/medical_accurate/ventricular_tachycardia_210bpm_5.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237002031_ventricular_tachycardia_210bpm_5.png?alt=media&token=01c2188a-6d00-494f-8e26-0180e8c66927",
  "/ecg/medical_accurate/ventricular_tachycardia_225bpm_6.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237004279_ventricular_tachycardia_225bpm_6.png?alt=media&token=2b41d5e3-3e9e-4acb-b5e8-2a91e431e6af",
  "/ecg/medical_accurate/vtach_150bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237006522_vtach_150bpm.png?alt=media&token=1cd8f1a1-7dd4-4743-ba8d-197ba2852eb5",
  "/ecg/medical_accurate/vtach_160bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237008765_vtach_160bpm.png?alt=media&token=84c9734e-bc19-4bda-a4dd-c3f7009ba963",
  "/ecg/medical_accurate/vtach_170bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237010968_vtach_170bpm.png?alt=media&token=ab6ee2ab-af40-4598-8d1f-f6332e20dff0",
  "/ecg/medical_accurate/vtach_180bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237013763_vtach_180bpm.png?alt=media&token=86a3df37-2e45-4a08-862b-a472456e6112",
  "/ecg/medical_accurate/vtach_190bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237016030_vtach_190bpm.png?alt=media&token=2217de54-da2f-42cf-b5e2-a18d5f32c751",
  "/ecg/medical_accurate/vtach_200bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237018237_vtach_200bpm.png?alt=media&token=f2c48ddc-7197-408f-85b6-0e0b75ddae0b",
  "/ecg/medical_accurate/vtach_210bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237020511_vtach_210bpm.png?alt=media&token=49c7fa01-ac1b-4623-b047-b3b281bc16f1",
  "/ecg/medical_accurate/rbbb_70bpm_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237022733_rbbb_70bpm_1.png?alt=media&token=5784dde2-d596-4a4d-8655-e7292de594cb",
  "/ecg/medical_accurate/rbbb_75bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237024976_rbbb_75bpm.png?alt=media&token=27f45c6d-4929-45f6-8779-1be8074c74d4",
  "/ecg/medical_accurate/rbbb_80bpm_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237027146_rbbb_80bpm_2.png?alt=media&token=f62d47ce-3c0e-46bf-b569-8d977a71a1ee",
  "/ecg/medical_accurate/rbbb_90bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237029332_rbbb_90bpm.png?alt=media&token=4687a541-1625-4785-9420-d3df67d3a99b",
  "/ecg/medical_accurate/rbbb_90bpm_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237032216_rbbb_90bpm_3.png?alt=media&token=cdc1cc25-d194-438c-bfe3-a5fc59292f3e",
  "/ecg/medical_accurate/rbbb_95bpm_4.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237034435_rbbb_95bpm_4.png?alt=media&token=b2bb076e-3e1b-41fa-9e22-989a6a148bc2",
  "/ecg/medical_accurate/lbbb_65bpm_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237036614_lbbb_65bpm_1.png?alt=media&token=95b5ff9a-f474-4b24-b52e-761bc3c19622",
  "/ecg/medical_accurate/lbbb_70bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237038898_lbbb_70bpm.png?alt=media&token=a7b185b7-db3a-4698-b26e-ecced49302b0",
  "/ecg/medical_accurate/lbbb_75bpm_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237041135_lbbb_75bpm_2.png?alt=media&token=af7f7e6e-4965-43b1-ace2-afce9cbe1ff8",
  "/ecg/medical_accurate/lbbb_85bpm.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237043317_lbbb_85bpm.png?alt=media&token=2d221020-fa1c-4759-9647-2e816d67a940",
  "/ecg/medical_accurate/lbbb_85bpm_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237045561_lbbb_85bpm_3.png?alt=media&token=d200cd6d-6808-44d8-8b4b-f382b180af56",
  "/ecg/medical_accurate/lbbb_90bpm_4.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237047865_lbbb_90bpm_4.png?alt=media&token=2f13c106-fb09-4dd1-8151-88d246e8da43",
  "/ecg/medical_accurate/pvc_70bpm_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237050116_pvc_70bpm_1.png?alt=media&token=46ff9042-8a71-473b-8d01-6ce171b17c1d",
  "/ecg/medical_accurate/pvc_78bpm_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237052427_pvc_78bpm_2.png?alt=media&token=42b4c68a-0e50-4200-8629-ffab1856a6f3",
  "/ecg/medical_accurate/pvc_85bpm_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237054651_pvc_85bpm_3.png?alt=media&token=6ba07061-91d0-4d89-9911-4ff8cffeff90",
  "/ecg/medical_accurate/atrial_flutter_75bpm_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237056861_atrial_flutter_75bpm_1.png?alt=media&token=9f364843-d106-4211-a7d6-102b11dd93d1",
  "/ecg/medical_accurate/atrial_flutter_100bpm_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237059969_atrial_flutter_100bpm_2.png?alt=media&token=6217bd36-0750-422b-a174-6c6a9ec240c0",
  "/ecg/medical_accurate/atrial_flutter_150bpm_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237062115_atrial_flutter_150bpm_3.png?alt=media&token=a21343cc-6ac4-4626-90b8-b239e8d5f9f4",
  "/ecg/medical_accurate/atrial_flutter_2to1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237064405_atrial_flutter_2to1.png?alt=media&token=755b88cb-2726-4ed1-975b-39e619559949",
  "/ecg/medical_accurate/supraventricular_tachycardia_160bpm_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237066631_supraventricular_tachycardia_160bpm_1.png?alt=media&token=bf9efb10-c310-474c-8d4d-e48fa1af65d2",
  "/ecg/medical_accurate/supraventricular_tachycardia_180bpm_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237068817_supraventricular_tachycardia_180bpm_2.png?alt=media&token=d33383aa-cf97-4e2a-940a-76b0612d4f29",
  "/ecg/medical_accurate/supraventricular_tachycardia_200bpm_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237071165_supraventricular_tachycardia_200bpm_3.png?alt=media&token=3800612c-2689-4273-a26b-afbabb10a61c",
  "/ecg/medical_accurate/first_degree_av_block_60bpm_1.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237073316_first_degree_av_block_60bpm_1.png?alt=media&token=cd0ac0c0-84ea-4be2-bbb0-889503e5789b",
  "/ecg/medical_accurate/first_degree_av_block_70bpm_2.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237075551_first_degree_av_block_70bpm_2.png?alt=media&token=9535d749-9331-44c9-b2df-8a8a53188c0b",
  "/ecg/medical_accurate/first_degree_av_block_80bpm_3.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmedical-accurate%2F1762237077735_first_degree_av_block_80bpm_3.png?alt=media&token=d3fb397f-580d-4434-8803-4430cd499a14",
  "/ecg/MI_ecg_database/Anterior_wall_MI/ami (2).jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237079998_ami%20(2).jpg?alt=media&token=eb66affb-a431-4959-ab19-21b8973dc534",
  "/ecg/MI_ecg_database/Anterior_wall_MI/ami (3).jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237082396_ami%20(3).jpg?alt=media&token=fb062afa-d23c-4825-9d36-020afc893441",
  "/ecg/MI_ecg_database/Anterior_wall_MI/AMI(7).jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237084726_AMI(7).jpg?alt=media&token=724a8853-36d8-45ce-83c9-1e0f93eb55d2",
  "/ecg/MI_ecg_database/Anterior_wall_MI/AMI.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237087239_AMI.jpg?alt=media&token=d2ff1d67-5237-4e1a-8953-d8de654a1615",
  "/ecg/MI_ecg_database/Anterior_wall_MI/AMI3.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237090536_AMI3.jpg?alt=media&token=1432d2e2-1975-476b-8943-7dd9a9d15ef5",
  "/ecg/MI_ecg_database/Anterior_wall_MI/AMI5.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237093014_AMI5.jpg?alt=media&token=08e6734d-a2f0-44e6-a2a0-36f46cfb003d",
  "/ecg/MI_ecg_database/Anterior_wall_MI/AMI6.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237096075_AMI6.jpg?alt=media&token=07d13558-6db0-42c2-97a2-70a00c6c4f38",
  "/ecg/MI_ecg_database/Anterior_wall_MI/AMI8.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237098944_AMI8.jpg?alt=media&token=37cbb538-b5b7-4d3c-8b24-70287521603f",
  "/ecg/MI_ecg_database/Anterior_wall_MI/AMI9 (2).jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237101306_AMI9%20(2).jpg?alt=media&token=a7282b8b-bf65-4ed7-8909-7bc7df852671",
  "/ecg/MI_ecg_database/Anterior_wall_MI/AMI9.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237104442_AMI9.jpg?alt=media&token=cf47206a-2663-4a2e-a617-a1d681f51c13",
  "/ecg/MI_ecg_database/Anterolateral_MI/anerolateral.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237106940_anerolateral.jpg?alt=media&token=c284809a-feed-41d5-81aa-dbf80298bd14",
  "/ecg/MI_ecg_database/Anterolateral_MI/ANTEROLATERAL.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237109462_ANTEROLATERAL.jpg?alt=media&token=70ffd6e1-d85b-4d5e-9d04-154d0be32834",
  "/ecg/MI_ecg_database/Inferior_wall_MI/imi (2).jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237111893_imi%20(2).jpg?alt=media&token=f4ef7d30-4b0f-44df-9f1d-5f9dd45a049d",
  "/ecg/MI_ecg_database/Inferior_wall_MI/imi (3).jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237114657_imi%20(3).jpg?alt=media&token=bb5d5836-fa53-4b2a-9335-53c9a1670486",
  "/ecg/MI_ecg_database/Inferior_wall_MI/imi (4).jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237117208_imi%20(4).jpg?alt=media&token=e8b16e80-508c-445a-933b-870e7cf5f7a1",
  "/ecg/MI_ecg_database/Inferior_wall_MI/imi (5).jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237119705_imi%20(5).jpg?alt=media&token=1ebe33ac-5382-43d0-b280-0e6b408f0527",
  "/ecg/MI_ecg_database/Inferior_wall_MI/imi (6).jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237122187_imi%20(6).jpg?alt=media&token=e3d643ed-894c-4179-b2e7-637ab23c9c2e",
  "/ecg/MI_ecg_database/Inferior_wall_MI/IMI(2).jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237124753_IMI(2).jpg?alt=media&token=ea69f596-bf55-4118-a642-1b778a513555",
  "/ecg/MI_ecg_database/Inferior_wall_MI/IMI.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237127125_IMI.jpg?alt=media&token=615d3e29-b548-473f-b1b3-42dd0f190991",
  "/ecg/MI_ecg_database/Inferior_wall_MI/IMI4.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237129505_IMI4.jpg?alt=media&token=ea68c084-206a-4e74-bc5e-33a0925a1e1d",
  "/ecg/MI_ecg_database/Inferior_wall_MI/imi5.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237132006_imi5.jpg?alt=media&token=8bd9487c-d610-4c8e-a545-22ca014ec487",
  "/ecg/MI_ecg_database/Inferior_wall_MI/imi6.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237134358_imi6.jpg?alt=media&token=31d5c327-cbc1-4fe8-9b03-705ecb9874b9",
  "/ecg/MI_ecg_database/Inferior_wall_MI/imi8.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237136757_imi8.jpg?alt=media&token=28bb9399-c457-4cf4-b1da-3e41504ea9b9",
  "/ecg/MI_ecg_database/Lateral_wall_MI/lmi (2).jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237139120_lmi%20(2).jpg?alt=media&token=1bb12697-9d88-4d6b-9f11-4f57b31b8840",
  "/ecg/MI_ecg_database/Lateral_wall_MI/lmi (3).jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237141339_lmi%20(3).jpg?alt=media&token=9a814c71-bb38-46d0-9af1-b82ed218b683",
  "/ecg/MI_ecg_database/Lateral_wall_MI/LMI.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237143625_LMI.jpg?alt=media&token=3c47e954-b6d8-44c7-99d2-20345f17eae2",
  "/ecg/MI_ecg_database/Lateral_wall_MI/lmi.png": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237146458_lmi.png?alt=media&token=373d35f5-514a-4cd2-9f0d-bed2e4a14a65",
  "/ecg/MI_ecg_database/Posterior_wall_MI/PMI.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237148646_PMI.jpg?alt=media&token=a02f5233-f4e4-46aa-b603-8d5f75481ee3",
  "/ecg/MI_ecg_database/Posterior_wall_MI/PMI2.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237151059_PMI2.jpg?alt=media&token=efc34da0-50fe-4564-8809-0adeda6fb17b",
  "/ecg/MI_ecg_database/Posterior_wall_MI/pmi3.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237154127_pmi3.jpg?alt=media&token=32432ea8-bdfc-4366-b6ff-85ae2e3e08a9",
  "/ecg/MI_ecg_database/Post_MI_evolved_MI/Post_AWMI (2).jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237156620_Post_AWMI%20(2).jpg?alt=media&token=f5d21281-1a13-4561-90f0-1d8f7130393c",
  "/ecg/MI_ecg_database/Post_MI_evolved_MI/post_awmi (3).jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237159459_post_awmi%20(3).jpg?alt=media&token=fd632f88-dbc1-4a7b-acca-17603e181011",
  "/ecg/MI_ecg_database/Post_MI_evolved_MI/Post_AWMI.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237161963_Post_AWMI.jpg?alt=media&token=a52c623c-87aa-4c88-9eb7-b2ddc517d399",
  "/ecg/MI_ecg_database/Post_MI_evolved_MI/Post_IWMI.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237164510_Post_IWMI.jpg?alt=media&token=0c45f7f5-603d-48af-820a-16a017e6b8f5",
  "/ecg/MI_ecg_database/Post_MI_evolved_MI/Post_LWMI.jpg": "https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/ecg-images%2Fmi-database%2F1762237167440_Post_LWMI.jpg?alt=media&token=6443c934-20eb-4c49-816d-679c96c94b4b"
};

// Read ECGSimulator.tsx
const simulatorPath = path.join(__dirname, 'src/components/ECGSimulator.tsx');
let content = fs.readFileSync(simulatorPath, 'utf-8');

// Create backup
const backupPath = simulatorPath + '.backup';
fs.writeFileSync(backupPath, content);
console.log(`📝 Created backup: ${backupPath}\n`);

// Replace all paths
let replacements = 0;
const notFound = [];

Object.keys(mapping).forEach(oldPath => {
  const firebaseUrl = mapping[oldPath];
  
  // Escape special regex characters in the old path
  const escapedOldPath = oldPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  
  // Create regex to match the path in single quotes
  const regex = new RegExp(`'${escapedOldPath}'`, 'g');
  
  const matches = content.match(regex);
  if (matches) {
    content = content.replace(regex, `'${firebaseUrl}'`);
    replacements += matches.length;
    console.log(`✅ [${replacements}] ${oldPath.split('/').pop()}`);
  } else {
    notFound.push(oldPath);
  }
});

// Save updated file
fs.writeFileSync(simulatorPath, content);

console.log(`\n✅ Update complete!`);
console.log(`📊 Statistics:`);
console.log(`   - Total mappings: ${Object.keys(mapping).length}`);
console.log(`   - Replacements made: ${replacements}`);
console.log(`   - Not found: ${notFound.length}`);

if (notFound.length > 0) {
  console.log(`\n⚠️  Paths not found in ECGSimulator.tsx:`);
  notFound.forEach(path => console.log(`   - ${path}`));
}

console.log(`\n✅ Updated file: ${simulatorPath}`);
console.log(`💾 Backup saved: ${backupPath}`);
console.log(`\n🎯 Next Steps:`);
console.log(`   1. Test ECG Simulator in all modes`);
console.log(`   2. Check browser console for any 404 errors`);
console.log(`   3. Verify images load from Firebase CDN`);
console.log(`   4. If everything works, delete backup file`);
