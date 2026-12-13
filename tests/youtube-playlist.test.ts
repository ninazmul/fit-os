import test from "node:test";
import assert from "node:assert/strict";
import {
  getYouTubePlaylistId,
  parseYouTubePlaylistFeed,
} from "../lib/youtube-playlist.ts";

test("YouTube playlist URL validation extracts only supported playlist links", () => {
  assert.equal(
    getYouTubePlaylistId(
      "https://youtube.com/playlist?list=PLWMD2ie_lO0I&si=example",
    ),
    "PLWMD2ie_lO0I",
  );
  assert.equal(
    getYouTubePlaylistId("https://example.com/playlist?list=PLWMD2ie_lO0I"),
    null,
  );
  assert.equal(
    getYouTubePlaylistId("https://youtube.com/playlist"),
    null,
  );
});

test("playlist feed parser returns video cards and decodes XML titles", () => {
  const feed = `
    <feed>
      <entry>
        <yt:videoId>Pk8Uds0YkA8</yt:videoId>
        <title>ভাত &amp; মাছ</title>
      </entry>
      <entry>
        <yt:videoId>not-a-video-id</yt:videoId>
        <title>Invalid entry</title>
      </entry>
    </feed>
  `;

  assert.deepEqual(parseYouTubePlaylistFeed(feed), [
    {
      id: "Pk8Uds0YkA8",
      title: "ভাত & মাছ",
      thumbnailUrl: "https://i.ytimg.com/vi/Pk8Uds0YkA8/hqdefault.jpg",
    },
  ]);
});
