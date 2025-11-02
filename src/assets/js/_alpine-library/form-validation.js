import Iodine from "@caneara/iodine";

import { isValueNotEmpty } from "~/utils/isKeyNotEmpty";

const FormValidation = function (config) {
  if (config === undefined) return {};

  return {
    //* Form
    isDummySubmit: config?.isDummySubmit ?? false,
    formData: {},
    allFormElements: null,
    isFormInvalid: true,
    iodine: null,
    fieldFocused: false,
    postState: {
      isPosting: false,
      response: {
        success: false,
        message: "",
        title: "",
        data: {},
      },
    },
    postMessage: {
      message: {},
      data: {},
    },
    isProcessing: false,
    isFormSubmitted: false,
    baseApiUrl: window.baseApiUrl || window.location.origin,
    postStatus: null,
    isAllFormValid: false,

    // netlify form
    isNetlifyForm: config.isNetlifyForm,
    //* URLS
    postApiUrl: config.postApiUrl !== undefined ? config.postApiUrl : "",

    //* State
    hasInit: config.hasInit,
    initDispatchName: config.initDispatchName !== undefined ? config.initDispatchName : "",
    contentType: config.contentType !== undefined ? config.contentType : "application/json",

    errorMessages: {
      after: "The date must be after: '[PARAM]'",
      afterOrEqual: "The date must be after or equal to: '[PARAM]'",
      array: "[FIELD] must be an array",
      before: "The date must be before: '[PARAM]'",
      beforeOrEqual: "The date must be before or equal to: '[PARAM]'",
      boolean: "[FIELD] must be true or false",
      date: "[FIELD] must be a date",
      different: "[FIELD] must be different to '[PARAM]'",
      endsWith: "[FIELD] must end with '[PARAM]'",
      email: "[FIELD] must be a valid email address",
      falsy: "[FIELD] must be a falsy value (false, 'false', 0 or '0')",
      in: "[FIELD] must be one of the following options: [PARAM]",
      integer: "[FIELD] must be an integer",
      json: "[FIELD] must be a parsable JSON object string",
      max: "[FIELD] must be less than or equal to [PARAM]",
      min: "[FIELD] must be greater than or equal to [PARAM]",
      maxLength: "[FIELD] must not be greater than '[PARAM]' in character length",
      minLength: "[FIELD] must not be less than '[PARAM]' character length",
      notIn: "[FIELD] must not be one of the following options: [PARAM]",
      numeric: "[FIELD] must be numeric",
      optional: "[FIELD] is optional",
      regexMatch: "[FIELD] must satisfy the regular expression: [PARAM]",
      required: "[FIELD] is required",
      same: "[FIELD] must be '[PARAM]'",
      startsWith: "[FIELD] must start with '[PARAM]'",
      string: "[FIELD] must be a string",
      truthy: "[FIELD] must be checked",
      url: "[FIELD] must be a valid url",
      uuid: "[FIELD] must be a valid UUID",
    },

    setupForm(isReset = false) {
      const vm = this;
      const inputElements = vm.allFormElements;

      vm.isFormInvalid = true;

      inputElements.forEach((element) => {
        const dataset = element.dataset;
        const validationName = dataset.validationName;
        const validationRules = dataset.validationRules.split(",");
        const isBoolean = dataset.isBoolean;
        let initialValue = dataset.initialValue;

        vm.formData[validationName] = {
          fieldName: dataset.validationFieldName,
          name: element.name,
          isBoolean: isBoolean === undefined ? false : true,
          value: initialValue ? initialValue : null,
          error: "",
          isError: isBoolean ? false : true,
          initialValue: initialValue,
          rules: [...validationRules],
        };

        if (isBoolean && initialValue === "true") {
          vm.formData[validationName].value = true;
        }
      });

      vm.$nextTick(() => {
        vm.setupValidation();
      });
    },

    setupValidation(isReset) {
      const vm = this;
      const iodine = new Iodine();

      vm.iodine = iodine;

      Object.keys(vm.formData).forEach((key) => {
        const item = vm.formData[key];

        if (isValueNotEmpty(item.initialValue)) {
          item.value = item.initialValue;
        } else {
          item.value = null;
        }

        vm.$watch(`formData.${key}.value`, () => {
          if (vm.postStatus !== null && vm.postStatus !== 200) {
            vm.postStatus = null;
          }

          vm.checkValid(item);
          Object.keys(vm.formData).forEach((key) => {
            const item = vm.formData[key];
            vm.checkValid(item, true);
          });
        });
      });

      // isReset = false;
    },

    isFormValid() {
      const vm = this;

      vm.isFormInvalid = Object.values(vm.formData).some((field) => field.error);
      return !this.isFormInvalid;
    },

    isFormBoolValid() {
      let isError = false;
      for (let item in this.formData) {
        if (this.formData[item].isError) {
          isError = true;
          break;
        }
      }
      return isError;
    },

    transformArrayToObject(inputString) {
      const [name, param] = inputString.split(":").map((item) => item.trim());

      if (param) {
        return { name, param };
      } else {
        return { name };
      }
    },

    getRuleMessage(rule, name) {
      const vm = this;
      const ruleObj = vm.transformArrayToObject(rule);

      let errorMessageItem = vm.errorMessages[ruleObj.name];
      let errorMessage = "";

      errorMessage = errorMessageItem
        .replace("[PARAM]", ruleObj.param !== undefined ? ruleObj.param : null)
        .replace("[FIELD]", name);

      return errorMessage;
    },

    setErrorMessage(item) {
      const vm = this;

      const messageObj = item.rules.reduce((acc, rule) => {
        acc[rule] = vm.getRuleMessage(rule, item.fieldName);
        return acc;
      }, {});

      return { ...messageObj };
    },

    checkValid(item, setBool) {
      const vm = this;

      let res = vm.iodine.assert(item.value, item.rules, vm.setErrorMessage(item));

      if (item.isBoolean) {
        const checkbox = document.querySelector(`input[name=${item.name}]`);
        if (checkbox.getAttribute("type") === "checkbox") {
          item.value = item.initialValue === "true" ? true : false;
        } else {
          item.value = false;
        }
      } else {
        if (item.rules[0] === "optional" && res.valid && item.value === null) {
          item.error = "";
          item.isError = false;
        } else if (item.rules[0] === "optional" && res.valid && isValueNotEmpty(item.value)) {
          item.error = null;
          item.isError = false;
        } else if (item.rules[0] !== "optional" && res.valid) {
          item.error = null;
          item.isError = false;
        } else {
          if (setBool && res.error) {
            item.isError = true;
          } else if (res.error) {
            item.error = res.error;
          }
        }
      }

      vm.isFormValid();
    },

    validateForm() {
      const vm = this;

      Object.keys(vm.formData).forEach((key) => {
        const item = vm.formData[key];

        vm.checkValid(item);
      });
    },

    handleSubmit(e) {
      const vm = this;

      vm.validateForm();

      if (vm.isDummySubmit) {
        return;
      }

      vm.$nextTick(async () => {
        if (!vm.isFormInvalid) {
          // const dataToSend = new URLSearchParams(new FormData(vm.$el)).toString();
          let dataToSend = {};

          Object.keys(vm.formData).forEach((key) => {
            const item = vm.formData[key];
            // pull email to
            dataToSend[item.name] = {
              value: item.value,
              rules: item.rules,
            };
          });

          // console.log("dataToSend", dataToSend);

          let body = JSON.stringify(dataToSend);

          if (vm.isNetlifyForm) {
            vm.contentType = "application/x-www-form-urlencoded";
            dataToSend = new URLSearchParams(new FormData(vm.$el)).toString();
            body = dataToSend;
          }

          let resp = await fetch(vm.$el.getAttribute("action"), {
            method: "POST",
            headers: { "Content-Type": vm.contentType },
            body: body,
          });

          if (resp.status === 200) {
            vm.isFormSubmitted = true;
            vm.isProcessing = false;
            vm.postStatus = resp.status;

            vm.$root.removeEventListener("submit", vm.handleSubmit);

            vm.$nextTick(() => {
              vm.setupForm(true);
            });
          } else {
            vm.postStatus = resp.status;
            vm.isFormSubmitted = false;
            vm.isProcessing = false;
          }
        }
      });
    },

    resetForm() {
      const vm = this;

      Object.keys(vm.formData).forEach((key) => {
        const item = vm.formData[key];
        item.value = null;
        item.error = "";
      });
    },

    init() {
      const vm = this;
      const form = vm.$el;
      const formElements = Array.from(form.querySelectorAll("[x-input]"));

      vm.allFormElements = formElements;

      vm.setupForm();

      // this event binding is used specially for netlify Forms
      vm.$el.addEventListener("submit", function (event) {
        event.preventDefault();
        vm.handleSubmit();
      });

      if (vm.hasInit) {
        vm.$nextTick(() => {
          vm.$dispatch(`${vm.initDispatchName}`);
        });
      }
    },
  };
};

export default FormValidation;
