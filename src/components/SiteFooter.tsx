function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <div className="footer-wordmark">Moodio</div>
        <p>상황과 기분을 바탕으로 어울리는 음악을 찾아주는 플레이리스트 추천 웹앱입니다.</p>
      </div>

      <div className="footer-meta" aria-label="Service information">
        <div>
          <span>Service</span>
          <strong>AI Playlist Recommendation</strong>
        </div>
        <div>
          <span>Music Data</span>
          <strong>Spotify Web API</strong>
        </div>
        <div>
          <span>Generation</span>
          <strong>Gemini API</strong>
        </div>
        <div>
          <span>Deploy</span>
          <strong>Railway</strong>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2026 Moodio</span>
        <span>Software Design Project</span>
      </div>
    </footer>
  );
}

export default SiteFooter;
