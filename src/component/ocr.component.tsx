import React, { useState } from "react";

export default function OcrComponent() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // ⚠️ Clé API pour test uniquement (ne jamais utiliser en production)
  const OPENAI_API_KEY = "you key";
  const handleFileChange = (f) => {
    setFile(f);
  };

  const analyze = async () => {
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      if (!file) throw new Error("Aucun fichier sélectionné");

      // Convertir le fichier image en Base64
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(",")[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const system = `Tu es un assistant français qui analyse des images de documents d'identité. 
    Ton rôle : 1) Identifier le type de pièce (carte nationale d'identité, permis de conduire, passeport, etc.).
    2) Extraire les informations suivantes : nom complet, date de naissance, numéro de document, date d’expiration, autorité émettrice, adresse, type de document, et niveau de confiance.
    Réponds uniquement en JSON structuré.`;

      const response = await fetch(
        "https://api.openai.com/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              { role: "system", content: system },
              {
                role: "user",
                content: [
                  {
                    type: "text",
                    text: "Analyse cette image et renvoie les informations extraites en JSON :",
                  },
                  {
                    type: "image_url",
                    image_url: { url: `data:image/jpeg;base64,${base64}` },
                  },
                ],
              },
            ],
          }),
        }
      );

      if (!response.ok) throw new Error(await response.text());
      const data = await response.json();
      const content = data.choices?.[0]?.message?.content ?? "";

      let parsed;
      try {
        parsed = JSON.parse(content);
      } catch (e) {
        const match = content.match(/\{[\s\S]*\}/);
        parsed = match ? JSON.parse(match[0]) : { brut: content };
      }

      setResult(parsed);
    } catch (e) {
      console.error(e);
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1 className="title">🪪 Analyse de pièce d’identité</h1>
      <p className="subtitle">
        Téléverse une image de carte d’identité ou de permis de conduire. pour
        extraire le texte et analyser les informations.
      </p>

      <div className="input-section">
        <label className="label">Fichier image :</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => handleFileChange(e.target.files[0])}
        />
      </div>

      <button onClick={analyze} disabled={loading || !file} className="button">
        Analyser
      </button>

      {loading && (
        <p className="loading">Analyse en cours... Veuillez patienter.</p>
      )}
      {error && <pre className="error">{error}</pre>}

      {result && (
        <div className="result-box">
          <h2>Résultat</h2>
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}

      <footer className="footer">
        ⚠️ Test uniquement. Ne pas exposer une clé API réelle en production.
      </footer>

      <style>{`
        body {
          font-family: 'Inter', sans-serif;
          background: #f5f6fa;
          margin: 0;
          padding: 0;
          color: #2f3640;
        }
        .container {
          max-width: 700px;
          margin: 50px auto;
          background: white;
          padding: 30px;
          border-radius: 16px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        .title {
          font-size: 1.8rem;
          font-weight: bold;
          margin-bottom: 10px;
          text-align: center;
        }
        .subtitle {
          text-align: center;
          color: #555;
          margin-bottom: 30px;
        }
        .input-section {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 20px;
        }
        .label {
          font-weight: 600;
        }
        .button {
          background-color: #005eff;
          color: white;
          padding: 10px 20px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: background 0.2s;
        }
        .button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .button:hover:not(:disabled) {
          background-color: #0044cc;
        }
        .loading {
          margin-top: 20px;
          color: #444;
        }
        .error {
          margin-top: 20px;
          color: #e84118;
          background: #ffeaea;
          padding: 10px;
          border-radius: 8px;
        }
        .result-box {
          margin-top: 30px;
          background: #f0f9ff;
          border-left: 5px solid #005eff;
          padding: 15px;
          border-radius: 8px;
        }
        .result-box h2 {
          margin-top: 0;
        }
        pre {
          white-space: pre-wrap;
          word-wrap: break-word;
        }
        .footer {
          margin-top: 30px;
          text-align: center;
          font-size: 0.8rem;
          color: #888;
        }
      `}</style>
    </div>
  );
}
