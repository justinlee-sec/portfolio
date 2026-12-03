function handler(event) {
  var request = event.request;
  var uri = request.uri;

  if (uri.endsWith('/')) {
    // /projects/ -> /projects/index.html
    request.uri = uri + 'index.html';
  } else if (!uri.includes('.')) {
    // /projects -> /projects/index.html (no file extension)
    request.uri = uri + '/index.html';
  }

  return request;
}