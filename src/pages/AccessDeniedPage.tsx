import { Link } from "react-router-dom";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export default function AccessDeniedPage() {
  useDocumentTitle("Access denied");
  return (
    <div className="panel p-4 p-md-5 text-center">
      <span className="stat-icon i-5 mx-auto mb-3">
        <i className="bi bi-shield-lock-fill" aria-hidden="true" />
      </span>
      <h2 className="font-display-xl text-2xl fw-bold">
        Staff access required
      </h2>
      <p className="mx-auto mb-4 max-w-xl text-muted">
        This area is reserved for club staff. You can still explore the
        schedule, sports, coaches, and tournaments.
      </p>
      <Link className="btn btn-accent" to="/dashboard">
        Return to dashboard
      </Link>
    </div>
  );
}
