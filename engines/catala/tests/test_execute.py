"""The adapter converts correctly between JSON and the code that Catala really generates.

`tests/catala/witness.catala_en` has a field for each type of Catala that the adapter converts.
"""

import json

import engine_catala
import pytest
import witness

PERSON = {"birth_date": "2001-02-28", "income": 1234.56, "member": True}
EVERY_TYPE = {
    "count": 7,
    "rate": 0.125,
    "amount": 20.5,
    "active": True,
    "first_inspection": "2026-12-31",
    "person": PERSON,
    "people": [PERSON],
    "bonus": 19.99,
    "holidays": ["2026-01-01", "2026-05-01"],
}


def execute(scope: str, inputs: dict, module: str = "witness") -> dict:
    # a Catala value equals the number it holds: the outputs are compared as the JSON that a caller receives
    return json.loads(json.dumps(engine_catala.execute(f"{module}:{scope}", inputs)))


@pytest.mark.parametrize("changes", [
    {},
    {"bonus": None, "active": False, "people": [], "holidays": []},
    {"count": 3.0, "amount": 1500, "rate": 2, "bonus": 0},
], ids=["every value", "empty values", "numbers in another notation"])
def test_a_value_of_each_type_goes_through_catala_unchanged(witness_module, changes):
    inputs = {**EVERY_TYPE, **changes}

    output = execute("every_type", inputs, witness_module)

    assert {key.removeprefix("same_"): value for key, value in output.items()} == inputs


def test_catala_computes_on_the_converted_values():
    assert execute("computes", {"amount": 20.5, "start": "2026-12-31"}) == {"half_amount": 10.25, "next_day": "2027-01-01"}


def test_an_enumeration_gives_its_case_and_its_content():
    assert execute("situations", {"rate": 0.5, "start": "2026-01-01"})["situations"] == [
        {"code": "Discount", "payload": 0.5},
        {"code": "Since", "payload": "2026-01-01"},
    ]


@pytest.mark.parametrize(("scope", "inputs"), [
    ("refuses_enumeration", {"situation": {"code": "Discount", "payload": 0.5}}),
    ("refuses_duration", {"length": "P3D"}),
])
def test_an_input_type_without_conversion_is_refused(scope, inputs):
    with pytest.raises(engine_catala.UnsupportedType, match="no conversion from JSON"):
        execute(scope, inputs)


@pytest.mark.parametrize(("reason", "message"), [(1, "concurring"), (3, "no computation"), (4, "division by zero"), (5, "assertion")])
def test_a_computation_that_catala_refuses_is_a_scope_error(witness_module, reason, message):
    with pytest.raises(engine_catala.ScopeError, match=message):
        execute("fails", {"reason": reason}, witness_module)


def test_an_error_that_catala_does_not_raise_goes_through(monkeypatch):
    def crash(fails_in: witness.FailsIn):
        raise ZeroDivisionError

    monkeypatch.setattr(witness, "fails", crash)

    with pytest.raises(ZeroDivisionError):
        execute("fails", {"reason": 1})


@pytest.mark.parametrize(("field", "value", "message"), [
    ("count", 3.9, "expected an integer, got 3.9"),
    ("count", "3", "expected a number, got str"),
    ("amount", True, "expected a number, got bool"),
    ("rate", None, "expected a number, got NoneType"),
    ("active", "false", "expected a boolean, got str"),
    ("first_inspection", 20260331, "expected a date written YYYY-MM-DD, got int"),
    ("first_inspection", "2026-02-30", "expected a date of the calendar, got '2026-02-30'"),
    ("people", PERSON, "expected a list, got dict"),
    ("person", [PERSON], "expected an object for the structure Person, got list"),
    ("person", {}, r"missing fields \['birth_date', 'income', 'member'\]"),
])
def test_a_json_value_of_another_type_is_refused(field, value, message):
    with pytest.raises(ValueError, match=message):
        execute("every_type", {**EVERY_TYPE, field: value})


def test_a_missing_input_is_named():
    with pytest.raises(ValueError, match="rate"):
        execute("situations", {"start": "2026-01-01"})


@pytest.mark.parametrize("target", ["witness.situations", ":situations", "witness:"])
def test_a_target_that_is_not_module_and_function_is_refused(target):
    with pytest.raises(ValueError, match="module:function"):
        engine_catala.execute(target, {})
