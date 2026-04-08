import { action } from "./_generated/server";
import { createGoogleGenerativeAI } from "@ai-sdk/google";

export const listModels = action({
  args: {},
  handler: async () => {
    const google = createGoogleGenerativeAI({
      apiKey: "AIzaSyAKd3avKlcMBQlLA4en8PYc_y45JfyfDYs",
    });
    
    // We try to fetch the models via a fetch call to the Google API directly
    // since the AI SDK doesn't expose a listModels helper easily.
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=AIzaSyAKd3avKlcMBQlLA4en8PYc_y45JfyfDYs`
    );
    
    const data = await response.json();
    console.log("Available Models:", JSON.stringify(data, null, 2));
    return data;
  },
});
