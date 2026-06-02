/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export async function geminiHide(zoneId: string): Promise<{ lat: number; lng: number; message: string }> {
  try {
    const response = await fetch("/api/gemini/hide", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ zoneId }),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error("Error calling backend hide:", error);
    // Return standard fallback if offline or request fails
    return { lat: 20, lng: 0, message: "I'm hiding somewhere in this zone! Come find me!" };
  }
}

export async function geminiProvideHint(
  zoneId: string, 
  hiderLocation: { lat: number; lng: number }, 
  previousGuesses: { lat: number; lng: number; distance: number; bearing: number }[]
): Promise<string> {
  try {
    const response = await fetch("/api/gemini/hint", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ zoneId, hiderLocation, previousGuesses }),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data.hint || "Keep looking! You'll never find me!";
  } catch (error) {
    console.error("Error calling backend hint:", error);
    return "You're getting warmer... or colder! Who knows!";
  }
}
