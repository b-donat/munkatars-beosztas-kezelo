import { useState } from "react";
/*import PageContainer from "../components/PageContainer";
import Header from "../components/Header";
import Card from "../components/Card";
import SearchInput from "../components/SearchInput";*/
import AreaSelect from "../components/AreaSelect";

const areas = [
  { id: "nb1", name: "NB1" },
  { id: "nb2", name: "NB2" },
  { id: "ground-floor", name: "Földszint" },
  { id: "courtyard", name: "Udvar" },
  { id: "parking", name: "Parkoló" },
];

export default function CleanerPage() {
  const [selectedArea, setSelectedArea] = useState("");

  return (
    <AreaSelect value={selectedArea} onChange={setSelectedArea} areas={areas} />
  );
}
