export default function updateLastPathSegment(newSegment: string) {
  const currentPath = window.location.pathname;

  const pathSegments = currentPath.split("/");

  if (pathSegments[pathSegments.length - 1] === "") {
    pathSegments[pathSegments.length - 2] = newSegment;
  } else {
    pathSegments.push("");
    pathSegments[pathSegments.length - 2] = newSegment;
  }

  const newPath = pathSegments.join("/");

  window.history.pushState({ path: newPath }, "", newPath);
}
