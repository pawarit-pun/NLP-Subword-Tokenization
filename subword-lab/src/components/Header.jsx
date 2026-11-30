export default function Header() {
  return (
    <header className="header">
      <div className="container header__inner">
        <a className="logo" href="/">
          subword<span className="logo__star">✱</span>lab
        </a>
        <nav className="nav">
          <a className="nav__link" href="#playground">Playground</a>
          <a
            className="nav__btn"
            href="https://github.com/"
            target="_blank"
            rel="noreferrer"
          >
            GitHub <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </div>
    </header>
  )
}
