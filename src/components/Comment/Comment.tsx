import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import styles from "./Comment.module.css";

interface CommentProp {
  author: string;
  body: string;
  createdAt: string;
  avatar?: string;
}

const OWNER = "caelondev";
const OWNER_URL = "https://codeberg.org/caelondev";

function sized(url: string, size: number) {
  try {
    const u = new URL(url);
    u.searchParams.set("s", String(size));
    return u.toString();
  } catch {
    return url;
  }
}

export function Comment({ author, body, createdAt, avatar }: CommentProp) {
  const [open, setOpen] = useState(false);

  const src = avatar ?? `https://github.com/${author}.png`;
  const profileUrl =
    author === OWNER ? OWNER_URL : `https://github.com/${author}`;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function download() {
    const full = sized(src, 460);
    try {
      const res = await fetch(full);
      const blob = await res.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${author}.png`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch {
      window.open(full, "_blank", "noopener,noreferrer");
    }
  }

  return (
    <div className={styles.comment}>
      <div className={styles.info}>
        <div className={styles.who}>
          <button
            type="button"
            className={styles.avatarButton}
            onClick={() => setOpen(true)}
            aria-label={`view ${author}'s profile picture`}
          >
            <img
              src={sized(src, 80)}
              alt=""
              className={styles.avatar}
              loading="lazy"
            />
          </button>
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.author}
          >
            {author}
          </a>
        </div>
        <span className={styles.createdAt}>
          {new Date(createdAt).toLocaleString()}
        </span>
      </div>
      <p className={styles.body}>{body}</p>

      {open &&
        createPortal(
          <div className={styles.lightbox} onClick={() => setOpen(false)}>
            <div
              className={styles.lightboxCard}
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={sized(src, 460)}
                alt={`${author}'s profile picture`}
                className={styles.lightboxImg}
              />
              <div className={styles.lightboxActions}>
                <a
                  href={sized(src, 460)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.lightboxButton}
                >
                  open original
                </a>
                <button
                  type="button"
                  className={styles.lightboxButton}
                  onClick={download}
                >
                  download
                </button>
                <button
                  type="button"
                  className={styles.lightboxButton}
                  onClick={() => setOpen(false)}
                >
                  close
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
