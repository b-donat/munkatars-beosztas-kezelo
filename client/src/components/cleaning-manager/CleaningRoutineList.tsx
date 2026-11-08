export default function CleaningRoutineList() {
  return (
    <section>
      <div className="d-flex align-items-center justify-content-between gap-3 px-1 mb-2">
        <h2 className="h5 mb-0">Napi rutinok</h2>

        <button
          type="button"
          className="btn btn-primary flex-shrink-0"
          aria-label="Új napi rutin létrehozása"
          title="Új rutin"
        >
          <i className="bi bi-plus-lg me-sm-2" aria-hidden="true" />
          <span className="d-none d-sm-inline">Új rutin</span>
        </button>
      </div>

      <div className="card border shadow-sm">
        <div className="card-body p-3">
          <p className="text-body-secondary mb-0">
            Itt lehet kezelni az automatikusan létrehozandó napi takarítási
            feladatokat.
          </p>
        </div>
      </div>
    </section>
  );
}
