export function getChapterProgress(
  scrollY: number,
  chapterTop: number,
  chapterHeight: number,
  viewportHeight: number,
) {
  const travel = Math.max(chapterHeight - viewportHeight, 1);
  return Math.min(1, Math.max(0, (scrollY - chapterTop) / travel));
}

export function getVideoTime(progress: number, duration: number) {
  return Math.min(duration, Math.max(0, progress) * duration);
}
