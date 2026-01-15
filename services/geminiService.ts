
import { GoogleGenAI } from "@google/genai";
import { Order, Ingredient, Expense } from "../types";

export const getBusinessInsights = async (
  orders: Order[],
  ingredients: Ingredient[],
  expenses: Expense[]
) => {
  // Verificación de seguridad para evitar crashes
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("Gemini API Key no encontrada en process.env");
    return "Configura tu API_KEY para recibir recomendaciones inteligentes.";
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const summaryData = {
    ventasTotales: orders.reduce((acc, curr) => acc + curr.total, 0),
    cantidadPedidos: orders.length,
    articulosBajoStock: ingredients.filter(i => i.stock <= i.minStock).map(i => i.name),
    gastosTotales: expenses.reduce((acc, curr) => acc + curr.amount, 0),
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Como consultor de restaurantes, analiza estos datos de la pizzería: ${JSON.stringify(summaryData)}. 
                 Dame 3 puntos clave, cortos y accionables para mejorar las ganancias o la operación. Responde exclusivamente en español.`,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return "No se pudieron generar recomendaciones en este momento.";
  }
};
