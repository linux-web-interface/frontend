import { useEffect, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import { X, Save, LoaderCircle, AlertCircle } from "lucide-react";
import api from "../js/api";
import "./CodeEditor.css";
import Draggable from "react-draggable";

function getLanguage(filename) {
  const extension = filename.split(".").pop()?.toLowerCase();

  const languages = {
    js: "javascript",
    jsx: "javascript",
    ts: "typescript",
    tsx: "typescript",
    py: "python",
    html: "html",
    css: "css",
    scss: "scss",
    json: "json",
    md: "markdown",
    php: "php",
    java: "java",
    c: "c",
    cpp: "cpp",
    h: "cpp",
    hpp: "cpp",
    cs: "csharp",
    go: "go",
    rs: "rust",
    sh: "shell",
    bash: "shell",
    sql: "sql",
    xml: "xml",
    yaml: "yaml",
    yml: "yaml",
    txt: "plaintext",
    env: "plaintext",
  };

  return languages[extension] || "plaintext";
}

function CodeEditor({ file, onClose, onSaved }) {
  const nodeRef = useRef(null);
  const [content, setContent] = useState("");
  const [originalContent, setOriginalContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const saveRef = useRef(null);

  const isDirty = content !== originalContent;
  const language = getLanguage(file.name);

  // ==============================
  // LOAD FILE
  // ==============================

  useEffect(() => {
    const controller = new AbortController();

    const loadFile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/editor/read", {
          params: {
            path: file.path,
          },
          signal: controller.signal,
        });

        const fileContent = response.data.content ?? "";

        setContent(fileContent);
        setOriginalContent(fileContent);
      } catch (err) {
        if (err.code === "ERR_CANCELED") return;

        setError(
          err.response?.data?.error || err.message || "Gagal membaca file.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadFile();

    return () => controller.abort();
  }, [file.path]);

  // ==============================
  // SAVE FILE
  // ==============================

  const handleSave = async () => {
    if (!isDirty || saving) return;

    try {
      setSaving(true);
      setError("");

      await api.put("/editor/save", {
        path: file.path,
        content,
      });

      setOriginalContent(content);

      onSaved?.();
    } catch (err) {
      setError(
        err.response?.data?.error || err.message || "Gagal menyimpan file.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Keep latest save function for Monaco keyboard shortcut.
  useEffect(() => {
    saveRef.current = handleSave;
  });

  // ==============================
  // CLOSE EDITOR
  // ==============================

  const handleClose = () => {
    if (isDirty) {
      const confirmed = window.confirm(
        "Ada perubahan yang belum disimpan. Yakin ingin menutup editor?",
      );

      if (!confirmed) return;
    }

    onClose();
  };

  // ==============================
  // RENDER
  // ==============================

  return (
    <div className="code-editor-overlay">
      <Draggable nodeRef={nodeRef} handle=".code-editor-header">
        <div ref={nodeRef} className="code-editor-window">
          <div className="code-editor-header">
            <div className="code-editor-file-info">
              <span className="code-editor-filename">
                {file.name}
                {isDirty && <span className="dirty-indicator"> ●</span>}
              </span>

              <small title={file.path}>{file.path}</small>
            </div>

            <div className="code-editor-actions">
              <button
                className="code-editor-save"
                onClick={handleSave}
                disabled={!isDirty || saving || loading}
                title="Save (Ctrl + S)"
              >
                {saving ? (
                  <LoaderCircle size={15} className="editor-spinner" />
                ) : (
                  <Save size={15} />
                )}

                <span>Save</span>
              </button>

              <button
                className="code-editor-close"
                onClick={handleClose}
                title="Close"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {error && (
            <div className="code-editor-error">
              <AlertCircle size={15} />
              <span>{error}</span>
            </div>
          )}

          <div className="code-editor-body">
            {loading ? (
              <div className="code-editor-loading">
                <LoaderCircle size={24} className="editor-spinner" />
                <span>Loading file...</span>
              </div>
            ) : error && !content ? (
              <div className="code-editor-loading">
                <AlertCircle size={24} />
                <span>File tidak dapat dibuka.</span>
              </div>
            ) : (
              <Editor
                height="100%"
                language={language}
                value={content}
                theme="vs-dark"
                onChange={(value) => setContent(value ?? "")}
                onMount={(editor, monaco) => {
                  editor.addCommand(
                    monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS,
                    () => saveRef.current?.(),
                  );
                }}
                options={{
                  fontSize: 14,
                  minimap: {
                    enabled: true,
                  },
                  automaticLayout: true,
                  wordWrap: "on",
                  scrollBeyondLastLine: false,
                  tabSize: 2,
                  insertSpaces: true,
                  renderWhitespace: "selection",
                  padding: {
                    top: 12,
                  },
                  bracketPairColorization: {
                    enabled: true,
                  },
                }}
              />
            )}
          </div>

          <div className="code-editor-statusbar">
            <span>{language}</span>
            <span>{isDirty ? "Unsaved changes" : "All changes saved"}</span>
          </div>
        </div>
      </Draggable>
    </div>
  );
}

export default CodeEditor;
