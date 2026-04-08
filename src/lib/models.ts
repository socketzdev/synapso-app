export type ModelConfig = {
  id: string;
  name: string;
  chef: string;
  chefSlug: string;
  providers: string[];
};

export const models: ModelConfig[] = [
  {
    id: "meta-llama/Llama-3.1-70B-Instruct",
    name: "Llama 3.1 70B (HF)",
    chef: "Hugging Face",
    chefSlug: "huggingface",
    providers: ["huggingface"],
  },
];
