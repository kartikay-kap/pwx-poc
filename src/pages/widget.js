"use strict";
var gmCallback = function () {};
window.addEventListener("load", function () {
  function l() {
    var c,
      d,
      p = JFCustomWidget.getWidgetSettings(),
      m = {},
      g = {
        street_number: "short_name",
        route: "long_name",
        locality: "long_name",
        postal_town: "long_name",
        sublocality_level_1: "long_name",
        administrative_area_level_1: "short_name",
        country: "long_name",
        postal_code: "short_name",
      },
      v = {
        "Street name": "route",
        "House number": "streetNumber",
        City: "locality",
        State: "administrativeAreaLevel1",
        "Postal code": "postalCode",
        Country: "country",
      },
      f = {
        streetNumber: "street_number",
        route: "route",
        locality: "locality",
        administrativeAreaLevel1: "administrative_area_level_1",
        country: "country",
        postalCode: "postal_code",
      };
    function b(e) {
      (e = (e = void 0 === e ? $("body").outerHeight() : e) < 140 ? 140 : e),
        JFCustomWidget.requestFrameResize({
          height: e + 10,
        });
    }
    function e() {
      var n = [];
      return (
        $.each(m, function (e, t) {
          (t = f[t]), (t = $("input#" + t).val());
          "" != t && n.push(e + ": " + t);
        }),
        n.join("\n")
      );
    }
    function h() {
      JFCustomWidget &&
        JFCustomWidget.sendData({
          value: e(),
        });
    }
    function y(e) {
      return e.replace(/^[\t ]+/g, "").replace(/[\t ]+$/g, "");
    }
    (this.init = function (e) {
      var t = p.fields || "Street name,House number,City,State,Postal code,Country";
      {
        var a;
        (t = t.split(",")),
          e &&
            e.value &&
            ((function (e) {
              $.each(e.split("\n"), function (e, t) {
                (t = t.split(":").map(y)), m[t[0]] && $("input#" + f[m[t[0]]]).val(t[1]);
              }),
                $("input[type=text]").prop("disabled", !1);
            })(e.value),
            (e = e.value.split("\n")),
            (a = {}),
            $.each(e, function (e, t) {
              var n,
                t = t.split(":");
              a["Postcode" === (n = t[0]) ? "Postal code" : "Street number" === n ? "House number" : n] = t[1];
            }),
            $.each(t, function (e, t) {
              var n = f[v[t]],
                t = p[v[t]];
              $("input#" + n).val(a[t]);
            }));
      }
      var n,
        e = Object.keys(v);
      $(e)
        .not(t)
        .each(function (e, t) {
          var n = f[v[t]],
            a = $("input#" + n).parents(".cell");
          switch (n) {
            case "street_number":
              $("input#route").parent().addClass("no-house-number");
              break;
            case "route":
              $("input#street_number").parent().addClass("no-route");
          }
          a.hide(), delete v[t];
        });
      for (n in v) {
        var i = p[v[n]] || n,
          o = (JFCustomWidgetUtils.isEmpty(i) && (i = n), (m[i] = v[n]), f[m[i]]);
        $("input#" + o)
          .siblings("label")
          .text(i);
      }
      (c = new google.maps.places.AutocompleteService()),
        (d = new google.maps.places.PlacesService(document.createElement("div")));
      var s = document.getElementById("results");
      const r = (e, t) => {
        t != google.maps.places.PlacesServiceStatus.OK ? (u([], t), console.log("no data")) : u(e, t);
      };
      function l(e) {
        d.getDetails(
          {
            placeId: e,
          },
          function (e, t) {
            if (t === google.maps.places.PlacesServiceStatus.OK) {
              var n,
                a = e;
              for (n in g)
                $("input#" + n)
                  .val("")
                  .prop("disabled", !1);
              var i = !!~a.types.indexOf("subpremise");
              if (a.address_components)
                for (var o = !0, s = 0; s < a.address_components.length; s++) {
                  var r,
                    l = a.address_components[s].types[0];
                  "locality" === l
                    ? (o = !1)
                    : !o || ("postal_town" !== l && "sublocality_level_1" !== l) || (l = "locality"),
                    i && "subpremise" === l && (i = a.address_components[s].short_name),
                    g[l] &&
                      ((r = a.address_components[s][g[l]]),
                      i && "street_number" === l && (r = i + "/" + r),
                      $("input#" + l).val(r));
                }
              h(), b();
            }
          },
        );
      }
      function u(e, t) {
        if (((s.innerHTML = ""), t != google.maps.places.PlacesServiceStatus.OK))
          s.innerHTML = '<div class="pac-item pac-item-error">Your search returned no result. Status: ' + t + "</div>";
        else {
          for (var n, a = 0; (n = e[a]); a++)
            s.innerHTML +=
              '<div class="pac-item" data-placeid="' +
              n.place_id +
              '" data-name="' +
              n.terms[0].value +
              '"><span class="pac-icon pac-icon-marker"></span>' +
              n.description +
              "</div>";
          for (var i, o = document.getElementsByClassName("pac-item"), a = 0; (i = o[a]); a++)
            i.onclick = function () {
              this.dataset.placeid &&
                ($("#autocomplete").val($(this).text()), (s.innerHTML = ""), l(this.dataset.placeid));
            };
          b($("#results").height() + 30);
        }
      }
      $("#autocomplete").on(
        "keydown",
        $.debounce(700, function (e) {
          var t = $(this).val();
          0 < t.length &&
            c.getQueryPredictions(
              {
                input: t,
              },
              r,
            );
        }),
      ),
        $("#autocomplete").on("blur", function () {
          b();
        }),
        $("#autocomplete").on("keydown", function (e) {
          b();
        });
    }),
      (this.getData = function () {
        var n = !1;
        return (
          $.each(Object.keys(g), function (e, t) {
            "" != $("input#" + t).val() && (n = !0);
          }),
          {
            valid: n,
            value: n ? e() : "",
          }
        );
      }),
      (this.fillData = function (e) {
        e = e.value;
        if (e) {
          var t = e.split("\n");
          if (t.length)
            for (var n = 0; n < t.length; n++) {
              var a,
                i = t[n].split(":");
              i.length && ((a = f[v[y(i[0])]]), (document.getElementById(a).value = y(i[1])));
            }
          h();
        }
      }),
      (this.getDefaultFields = function () {
        return v;
      }),
      (this.getFieldsAlias = function () {
        return f;
      });
  }
  JFCustomWidget.subscribe("translatable", function () {
    var e = JFWidgetTranslation.getTranslatables(function (e) {
      var t,
        n = JFCustomWidget.getWidgetSettings(),
        a = [],
        i = new l().getDefaultFields();
      for (t in i) a.push(n[i[t]]);
      return e.concat(a);
    });
    JFCustomWidget.sendTranslatables(e);
  }),
    JFCustomWidget.subscribe("translate", function (e) {
      var t,
        n = JFCustomWidget.getWidgetSettings(),
        a = new l(),
        i = a.getDefaultFields(),
        o = a.getFieldsAlias();
      for (t in i) {
        var s = i[t],
          r = JFWidgetTranslation.getTranslation(e, n[s], e.to);
        void 0 !== r &&
          "" != r &&
          0 != r &&
          $("input#" + o[s])
            .siblings("label")
            .text(r);
      }
      JFWidgetTranslation.translate(e);
    });
  JFCustomWidget.setupLibraries(function (e) {
    return (
      "https://maps.google.com/maps/api/js?v=3.exp&libraries=places&key=" +
      (e.apiKey || "AIzaSyDKZpVkplYZVFDqrE_8qmBl3ezuDqcfCiA").trim() +
      "&callback=gmCallback"
    );
  }).subscribe("ready", function (e) {
    var t = new l();
    t.init(e),
      JFCustomWidget.subscribe("submit", function () {
        JFCustomWidget.sendSubmit(t.getData());
      }),
      JFCustomWidget.subscribe("populate", t.fillData);
  });
}),
  (function (e, c) {
    var a,
      t = e.jQuery || e.Cowboy || (e.Cowboy = {});
    (t.throttle = a =
      function (i, o, s, r) {
        var l,
          u = 0;
        function e() {
          var e = this,
            t = +new Date() - u,
            n = arguments;
          function a() {
            (u = +new Date()), s.apply(e, n);
          }
          r && !l && a(),
            l && clearTimeout(l),
            r === c && i < t
              ? a()
              : !0 !== o &&
                (l = setTimeout(
                  r
                    ? function () {
                        l = c;
                      }
                    : a,
                  r === c ? i - t : i,
                ));
        }
        return (
          "boolean" != typeof o && ((r = s), (s = o), (o = c)), t.guid && (e.guid = s.guid = s.guid || t.guid++), e
        );
      }),
      (t.debounce = function (e, t, n) {
        return n === c ? a(e, t, !1) : a(e, n, !1 !== t);
      });
  })(this);
