interface Diagnosis {
  diagnosis: string;
  probability: number;
  summary: string;
}

export interface ECGAnalysisResult {
  diagnoses: Diagnosis[];
  confidence: number;
  processingTime: number;
  analysisId: string;
}

export interface ECGAnalysisError {
  code: string;
  message: string;
  details?: any;
}

export class ECGAnalysisService {
  private apiKey: string;
  private baseUrl: string;
  private provider: 'openai' | 'gemini' | 'custom';

  constructor(apiKey: string, provider: 'openai' | 'gemini' | 'custom' = 'openai', baseUrl?: string) {
    this.apiKey = apiKey;
    this.provider = provider;
    
    // Set default base URLs for different providers
    switch (provider) {
      case 'openai':
        this.baseUrl = baseUrl || 'https://api.openai.com/v1';
        break;
      case 'gemini':
        this.baseUrl = baseUrl || 'https://generativelanguage.googleapis.com/v1beta';
        break;
      case 'custom':
        this.baseUrl = baseUrl || '';
        break;
    }
  }

  async analyzeECG(imageFile: File): Promise<ECGAnalysisResult> {
    const startTime = Date.now();
    
    try {
      // Convert image to base64
      const base64Image = await this.fileToBase64(imageFile);
      
      let result: ECGAnalysisResult;
      
      switch (this.provider) {
        case 'openai':
          result = await this.analyzeWithOpenAI(base64Image);
          break;
        case 'gemini':
          result = await this.analyzeWithGemini(base64Image);
          break;
        case 'custom':
          result = await this.analyzeWithCustomAPI(base64Image);
          break;
        default:
          throw new Error('Unsupported AI provider');
      }
      
      result.processingTime = Date.now() - startTime;
      return result;
      
    } catch (error) {
      console.error('ECG Analysis Error:', error);
      throw this.handleError(error);
    }
  }

  private async analyzeWithOpenAI(base64Image: string): Promise<ECGAnalysisResult> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o', // Use GPT-4 with vision capabilities
        messages: [
          {
            role: 'system',
            content: `You are an expert cardiologist analyzing ECG images. Provide a detailed analysis with multiple possible diagnoses, each with a probability score (0.0-1.0) and clinical summary. Return your response in this exact JSON format:
            {
              "diagnoses": [
                {
                  "diagnosis": "Primary diagnosis name",
                  "probability": 0.85,
                  "summary": "Detailed clinical explanation"
                }
              ],
              "confidence": 0.9,
              "analysisId": "unique_id"
            }`
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Analyze this ECG image and provide possible diagnoses with probability scores. Focus on rhythm, conduction, morphology, and any abnormalities.'
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/jpeg;base64,${base64Image}`
                }
              }
            ]
          }
        ],
        max_tokens: 1000
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`OpenAI API Error: ${error.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    
    try {
      const analysis = JSON.parse(content);
      return {
        ...analysis,
        processingTime: 0 // Will be set by caller
      };
    } catch (parseError) {
      throw new Error('Failed to parse AI response');
    }
  }

  private async analyzeWithGemini(base64Image: string): Promise<ECGAnalysisResult> {
    const response = await fetch(`${this.baseUrl}/models/gemini-1.5-pro-latest:generateContent?key=${this.apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `Analyze this ECG image and provide possible diagnoses. Return your response in this exact JSON format:
                {
                  "diagnoses": [
                    {
                      "diagnosis": "Primary diagnosis name",
                      "probability": 0.85,
                      "summary": "Detailed clinical explanation"
                    }
                  ],
                  "confidence": 0.9,
                  "analysisId": "unique_id"
                }`
              },
              {
                inline_data: {
                  mime_type: 'image/jpeg',
                  data: base64Image
                }
              }
            ]
          }
        ]
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Gemini API Error: ${error.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    const content = data.candidates[0].content.parts[0].text;
    
    try {
      const analysis = JSON.parse(content);
      return {
        ...analysis,
        processingTime: 0 // Will be set by caller
      };
    } catch (parseError) {
      throw new Error('Failed to parse AI response');
    }
  }

  private async analyzeWithCustomAPI(base64Image: string): Promise<ECGAnalysisResult> {
    // For custom API endpoints
    const response = await fetch(`${this.baseUrl}/analyze-ecg`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        image: base64Image,
        format: 'base64'
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Custom API Error: ${error.message || 'Unknown error'}`);
    }

    return await response.json();
  }

  private async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // Remove data URL prefix (data:image/jpeg;base64,)
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  private handleError(error: any): ECGAnalysisError {
    if (error.message?.includes('API Error')) {
      return {
        code: 'API_ERROR',
        message: error.message,
        details: error
      };
    }
    
    if (error.message?.includes('Failed to parse')) {
      return {
        code: 'PARSE_ERROR',
        message: 'Failed to parse AI response. Please try again.',
        details: error
      };
    }
    
    return {
      code: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred during ECG analysis.',
      details: error
    };
  }

  // Test connection method
  async testConnection(): Promise<boolean> {
    try {
      switch (this.provider) {
        case 'openai':
          const response = await fetch(`${this.baseUrl}/models`, {
            headers: { 'Authorization': `Bearer ${this.apiKey}` }
          });
          return response.ok;
        case 'gemini':
          const geminiResponse = await fetch(`${this.baseUrl}/models?key=${this.apiKey}`);
          return geminiResponse.ok;
        case 'custom':
          const customResponse = await fetch(`${this.baseUrl}/health`);
          return customResponse.ok;
        default:
          return false;
      }
    } catch {
      return false;
    }
  }
}

// Create service instances based on environment
export const createECGAnalysisService = () => {
  const provider = (import.meta.env.VITE_ECG_AI_PROVIDER as 'openai' | 'gemini' | 'custom') || 'openai';
  const apiKey = import.meta.env.VITE_ECG_API_KEY || '';
  const baseUrl = import.meta.env.VITE_ECG_API_BASE_URL;
  
  if (!apiKey) {
    throw new Error('ECG API key not configured. Please set VITE_ECG_API_KEY in your environment variables.');
  }
  
  return new ECGAnalysisService(apiKey, provider, baseUrl);
};