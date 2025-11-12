import Cards from './Cards';
import './Dashboard.css';

export default function Dashboard() {
  return (
    <div className="dashboard-container">
      <div className="card-dashboard">
        <Cards />
      </div>
    </div>
  );
}
