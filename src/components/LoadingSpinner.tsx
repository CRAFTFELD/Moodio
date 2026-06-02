function LoadingSpinner() {
  return (
    <div className="loading-box" role="status" aria-live="polite">
      <span className="spinner" />
      <p>추천을 만드는 중입니다.</p>
    </div>
  );
}

export default LoadingSpinner;
