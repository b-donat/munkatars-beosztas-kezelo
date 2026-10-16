import { Button, Container } from "react-bootstrap";

function CleaningPage() {
  return (
    <Container className="py-5">
      <h1>CleaningPage működik</h1>

      <p>
        Ha ezt a szöveget látod, akkor az App.tsx megfelelően betölti
        a CleaningPage komponenst.
      </p>

      <Button variant="primary">
        Bootstrap tesztgomb
      </Button>
    </Container>
  );
}

export default CleaningPage;