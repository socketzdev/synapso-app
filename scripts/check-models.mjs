async function checkModels() {
  const apiKey = "AIzaSyAKd3avKlcMBQlLA4en8PYc_y45JfyfDYs";
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.models) {
      console.log("MODELS FOUND:");
      data.models.forEach(m => {
        console.log(`- ${m.name}`);
      });
    } else {
      console.log("ERROR DATA:", JSON.stringify(data, null, 2));
    }
  } catch (error) {
    console.error("FETCH ERROR:", error);
  }
}

checkModels();
