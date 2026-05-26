import { demoScenario } from './data/demoScenario';
import { ScenarioWizard } from './components/ScenarioWizard';
import './styles.css';

export default function App() {
  return <ScenarioWizard initialScenario={demoScenario} />;
}
