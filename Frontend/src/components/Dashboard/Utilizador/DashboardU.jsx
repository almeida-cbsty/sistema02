import Cards from './CardsU';
import './DashboardU.css';

export default function Dashboard() {
  return (
    <div className="dashboard-container">
      <div className="card-dashboard">
        <Cards />
      </div>
    </div>
  );
}
