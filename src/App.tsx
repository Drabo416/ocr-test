import { useState } from "react";
import reactLogo from "./assets/react.svg";
import viteLogo from "/vite.svg";
import "./App.css";
import OcrComponent from "./component/ocr.component";

function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <OcrComponent></OcrComponent>
    </>
  );
}

export default App;
