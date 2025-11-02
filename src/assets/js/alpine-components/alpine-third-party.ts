import type { AlpineComponent } from "alpinejs";
// import type { ThirdPartyScriptStoryblok } from "component-types-sb";

type ThirdPartyScriptStoryblok = {
  script_name?: string;
  script_content?: string;
  script_delay?: string;
  tag?: "" | "head" | "body";
  _uid: string;
  component: "third-party-script";
};

type Config = {
  data: string;
  singleScriptMode: boolean;
};

type ThirdParty = AlpineComponent<{
  data: string;
  scripts: ThirdPartyScriptStoryblok[];
  addScript: (script: ThirdPartyScriptStoryblok) => void;
  init: () => void;
}>;

export function thirdParty(config: Config) {
  return <ThirdParty>{
    data: config.data ? config.data : [],
    scripts: [],
    addScript(script) {
      if (script?.tag === "head") {
        // https://grrr.tech/posts/create-dom-node-from-html-string/
        const findHead = document.querySelector("head");
        // console.log("script.script_delay", script);
        if (script?.script_delay && script?.script_content && findHead) {
          setTimeout(
            () => {
              // findHead.insertAdjacentHTML("beforeend", script.script_content);
              if (script?.script_content) {
                const node = document.createRange().createContextualFragment(script.script_content);
                document.head.prepend(node);
                // console.log(script.script_name, "was added");
              }
            },
            parseInt(script.script_delay) * 1000 || 10,
          );
        }

        if (!script?.script_delay && script?.script_content && findHead) {
          setTimeout(() => {
            // findHead.insertAdjacentHTML("beforeend", script.script_content);
            if (script?.script_content) {
              const node = document.createRange().createContextualFragment(script.script_content);
              document.head.prepend(node);
              // console.log(script?.script_name, "was added");
            }
          }, 10);
        }
      }

      if (script.tag === "body") {
        // https://grrr.tech/posts/create-dom-node-from-html-string/
        const findBody = document.querySelector("body");
        // console.log("script.script_delay", script);
        if (script?.script_delay && script?.script_content && findBody) {
          setTimeout(
            () => {
              // findHead.insertAdjacentHTML("beforeend", script.script_content);
              if (script?.script_content) {
                const node = document.createRange().createContextualFragment(script.script_content);
                document.body.prepend(node);
                // console.log(script?.script_name, "was added");
              }
            },
            parseInt(script.script_delay) * 1000 || 10,
          );
        }

        if (!script?.script_delay && script?.script_content && findBody) {
          setTimeout(() => {
            // findBody.insertAdjacentHTML("beforeend", script.script_content);
            if (script.script_content) {
              const node = document.createRange().createContextualFragment(script.script_content);
              document.body.prepend(node);
              // console.log(script?.script_name, "was added");
            }
          }, 10);
        }
      }
    },

    init() {
      try {
        if (!config.singleScriptMode) {
          const tempScripts = JSON.parse(JSON.stringify(this.data));
          if (Array.isArray(tempScripts)) {
            this.scripts.push(...tempScripts);
          }
          for (const script of this.scripts) {
            this.addScript(script);
          }
        } else {
          const tempScripts = JSON.parse(JSON.stringify(this.data));
          this.addScript(tempScripts);
        }
      } catch (e) {
        console.error("Error while adding third party script", e);
        this.scripts = [];
      }
    },
  };
}
