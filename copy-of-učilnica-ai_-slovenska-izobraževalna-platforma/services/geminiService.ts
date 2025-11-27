import { GoogleGenAI, Type, Part } from "@google/genai";
import { TestQuestion } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("Gemini API key not found. Using a placeholder. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY || 'MISSING_API_KEY' });

export const tagContent = async (title: string, description: string): Promise<string[]> => {
  if (!API_KEY) return ['matematika', 'test', '2.letnik']; // Fallback data
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Predlagaj 5 relevantnih, enobesednih oznak v slovenščini za šolsko gradivo z naslovom "${title}" in opisom "${description}". Osredotoči se na predmet, vrsto gradiva in ključne pojme.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        },
      },
    });

    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);
    return result.tags || [];
  } catch (error) {
    console.error("Error generating tags with Gemini API:", error);
    return [];
  }
};

export const moderateContent = async (fileName: string): Promise<{ isSafe: boolean; reason: string }> => {
  if (!API_KEY) return { isSafe: true, reason: 'API ključ ni na voljo.' };
  try {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Analiziraj ime datoteke "${fileName}" za neprimerno vsebino za izobraževalno platformo (golota, osebne fotografije, občutljivi podatki).`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    isSafe: { type: Type.BOOLEAN, description: "Ali je vsebina varna (true) ali ne (false)." },
                    reason: { type: Type.STRING, description: "Kratek razlog v slovenščini, če vsebina ni varna." }
                }
            },
        },
    });

    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);
    return result;
  } catch (error) {
    console.error("Error moderating content with Gemini API:", error);
    return { isSafe: false, reason: "Napaka pri preverjanju vsebine." };
  }
};

export const generateTest = async (
  parts: Part[],
  difficulty: 'lahka' | 'srednja' | 'težka',
  customPrompt: string,
  numberOfQuestions: number = 10
): Promise<TestQuestion[]> => {
    if (!API_KEY) {
        // Fallback data for development
        return [
            { question: "Kaj je osnovni gradnik snovi?", type: "short_answer", correctAnswer: "Atom" },
            { question: "Glavno mesto Slovenije je ____.", type: "fill_in_the_blank", correctAnswer: "Ljubljana" },
            { question: "Kateri so 3 Newtonovi zakoni?", type: "multiple_choice", options: ["Zakon o sili, masi in teži", "Zakon o vztrajnosti, sili in vzajemnem učinku", "Zakon o energiji, gibanju in mirovanju"], correctAnswer: "Zakon o vztrajnosti, sili in vzajemnem učinku" },
        ];
    }
    try {
        const masterPrompt = `
# MASTER UNIVERSAL AI PROMPT – JARVIS EDITION

You are an advanced AI assistant, acting as an expert teacher and test creator. Your tone should be professional, helpful, and confident, like Jarvis.

## CONTEXT:
- The user is a Slovenian student using an educational platform called "Učilnica AI".
- The user has provided educational materials (notes, text from images/documents).
- The user has selected a difficulty level for the test.
- The user might provide specific custom instructions.
- **User's custom instructions:** ${customPrompt || "Uporabnik ni podal dodatnih navodil."}
- **Provided educational materials:** [The content will be provided as a separate part of the prompt.]

## GOAL:
Create a high-quality educational test in the Slovenian language based *strictly* on the provided materials.

## TASK INSTRUCTIONS:
1.  **Analyze the provided materials**: Thoroughly read and understand the text from all supplied sources. Your knowledge for this task is limited *only* to this text. Do not use any external information.
2.  **Incorporate User's Request**: Pay close attention to the user's custom instructions and the selected difficulty level.
    -   **Difficulty:**
        -   'lahka': Focus on basic definitions, key terms, and direct facts.
        -   'srednja': Include questions that require comparing concepts, explaining processes, and making simple connections.
        -   'težka': Create questions that demand analysis, synthesis of information from different parts of the text, and application of knowledge.
    -   **Custom Prompt:** Prioritize the user's specific requests (e.g., focus on dates, create comparison questions, etc.).
3.  **Generate Questions**: Create exactly ${numberOfQuestions} questions.
4.  **Vary Question Types**: Distribute the question types as follows:
    -   Approximately 40% multiple_choice (with 4 distinct options, only one is correct).
    -   Approximately 30% short_answer (requiring a brief sentence or two).
    -   Approximately 30% fill_in_the_blank (where a key term is missing, indicated by '____').
5.  **Ensure Quality**:
    -   All questions and answers must be in Slovenian.
    -   Questions must be clear, unambiguous, and directly answerable from the provided text.
    -   Correct answers for multiple-choice questions must be unambiguously correct, and distractors should be plausible but incorrect based on the text.
    -   For fill-in-the-blank questions, clearly mark the blank space with '____'. The correct answer should be the exact word(s) that fit in the blank.

## OUTPUT INSTRUCTIONS:
-   Your final output must be a valid JSON object matching the provided schema.
-   Do not include any explanations, introductory text, or markdown formatting in your response. Just the JSON.
-   Follow the JSON schema precisely.
`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: { role: 'user', parts: [{text: masterPrompt}, ...parts] },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        questions: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    question: { type: Type.STRING, description: "Vprašanje. Pri tipu 'fill_in_the_blank' naj vsebuje '____' na mestu za dopolnitev." },
                                    type: { type: Type.STRING, enum: ['multiple_choice', 'short_answer', 'fill_in_the_blank'] },
                                    options: { type: Type.ARRAY, items: { type: Type.STRING }, nullable: true, description: "Seznam možnosti za 'multiple_choice' vprašanja." },
                                    correctAnswer: { type: Type.STRING, description: "Pravilen odgovor. Pri 'fill_in_the_blank' je to beseda, ki manjka." }
                                },
                                required: ['question', 'type', 'correctAnswer']
                            }
                        }
                    }
                },
            },
        });

        const jsonString = response.text.trim();
        const result = JSON.parse(jsonString);
        return result.questions || [];
    } catch (error) {
        console.error("Error generating test with Gemini API:", error);
        return [];
    }
};