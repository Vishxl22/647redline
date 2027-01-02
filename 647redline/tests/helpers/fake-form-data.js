// Forms with photos. jsdom and Node.js each have their own kind of form and file, and they do
// not mix. This reads a jsdom form and keeps it as the Node.js kind, so it can reach the server.

const NodeFormData = globalThis.FormData;
const NodeFile = globalThis.File;

export function makeFormDataFor(window) {
  return class extends NodeFormData {
    constructor(form) {
      super();

      if (form) {
        for (const [name, value] of new window.FormData(form)) {
          this.append(name, value);
        }
      }
    }

    append(name, value, ...fileName) {
      if (value instanceof window.File) {
        // Same name, type and size. What is in the picture does not matter to a test.
        const content = new Uint8Array(value.size);
        super.append(name, new NodeFile([content], value.name, { type: value.type }));
      } else {
        super.append(name, value, ...fileName);
      }
    }
  };
}
