import Cards from './Cards_admin';
import './Dashboard_admin.css';

export default function Dashboard_admin() {
  return (
    <div className="dashboard-container">
      <div className="card-dashboard">
        <Cards />
      </div>
    </div>
  );
}
