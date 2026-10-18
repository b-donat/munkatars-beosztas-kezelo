interface HeaderProps {
  pageTitle: string;
}

export default function Header({ pageTitle }: HeaderProps) {
  const userName = "Hossszú_vezetéknék_Mária Magdolna";

  const monogram = "NM";

  const currentDate = new Intl.DateTimeFormat("hu-HU", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(new Date());

  return (
    <header className="bg-primary text-white">
      <div className="container d-flex align-items-center py-2 gap-2 justify-content-between">
        <div className="d-flex  align-items-center gap-2 overflow-hidden">
          <img
            src="/eto_logo.png"
            width="48"
            height="48"
            alt="ETO logó"
            className="img-fluid flex-shrink-0"
          />

          <h1 className="fs-5 fw-bold m-0 text-truncate">{pageTitle}</h1>
        </div>

        <div className="d-flex align-items-center gap-2">
          <div className="d-none d-md-block text-end">
            <div>{userName}</div>

            <div className="small opacity-75">{currentDate}</div>
          </div>
          <button
            type="button"
            className="btnb btn-light text-primary  rounded-circle p-0 border-0 text-white"
          >
            {monogram}
          </button>
        </div>
      </div>
    </header>
  );
}
