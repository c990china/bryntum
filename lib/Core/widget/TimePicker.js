import Container from './Panel.js';
import DateHelper from '../helper/DateHelper.js';
import DomHelper from '../helper/DomHelper.js';
import TimeZonable from '../mixin/TimeZonable.js';

DomHelper.loadStylesheet('Core/widget/TimePicker.css');

// import Stylesheet from './TimePicker.css' with { type: 'css' };
// DomHelper.applyStylesheet(Stylesheet, 'TimePicker');

/**
 * @module Core/widget/TimePicker
 */
const
    hours   = Array.from(Array(24)).map((_, i) => {
        return { id : i, text : String(i + 100).slice(1) };
    }),
    seconds = Array.from(Array(60)).map((_, i) => {
        return { id : i, text : String(i + 100).slice(1) };
    });

/**
 * A floating picker panel that displays scrollable hour, minute, and optionally second columns for time selection.
 * Each column is a {@link Core.widget.List} that the user can scroll or click to pick a value. This widget is used
 * internally as the picker for {@link Core.widget.TimeField} and is not typically instantiated directly.
 *
 * ```javascript
 * new TimeField({
 *     label    : 'Time field',
 *     appendTo : document.body,
 *     // Configure the time picker
 *     picker   : {
 *         cls : 'my-picker-class'
 *     }
 * });
 * ```
 *
 * ## Contained widgets
 *
 * The default widgets contained in this picker are:
 *
 * | Widget ref | Type                     | Description       |
 * |------------|--------------------------|-------------------|
 * | `hour`     | {@link Core.widget.List} | The hour picker   |
 * | `minute`   | {@link Core.widget.List} | The minute picker |
 * | `second`   | {@link Core.widget.List} | The second picker |
 *
 * ## See also
 *
 * - {@link Core.widget.TimeField} - Text input field that uses this picker
 * - {@link Core.widget.DateTimeField} - Combined date and time field
 *
 * This class is not intended for direct use in applications. It is used internally by the
 * {@link Core.widget.TimeField} class.
 *
 * @extends Core/widget/Container
 * @classtype timepicker
 * @widget
 */
export default class TimePicker extends TimeZonable(Container) {



    //region Config

    static $name = 'TimePicker';

    static type = 'timepicker';

    static configurable = {
        rendition : {
            button      : 'text',
            numberfield : 'outlined'
        },

        floating : true,
        layout   : 'hbox',
        defaults : {
            type         : 'list',
            displayField : 'id',
            itemTpl(r) {
                const
                    value      = r.id,
                    displayVal = this.ref !== 'hour' || this.owner.is24Hour || value ? value : 12;

                return String(displayVal + 100).slice(1);
            },
            itemCls        : 'b-time-picker-item',
            itemsFocusable : false,
            scrollable     : {
                overflowY : 'hidden-scroll'
            },
            onSelectionChange : 'up.onSelectionChange',
            navigator         : {
                activateOnMouseover : true
            }
        },
        items : {
            hour : {
                items : hours
            },
            minute : {
                items : []
            },
            second : {
                hidden : true,
                items  : seconds
            }
        },

        step : {
            magnitude : 5,
            unit      : 'm'
        },

        /**
         * How the picker renders its choices. The default `'columns'` mode shows separate scrolling
         * hour/minute/second columns. Set to `'list'` to show a single scrolling list of complete times,
         * stepped by the {@link #config-step} between {@link #config-min} and {@link #config-max}.
         * @config {'columns'|'list'}
         * @default 'columns'
         */
        pickerType : 'columns',

        autoShow : false,

        trapFocus : true,

        /**
         * Time value, which can be a Date or a string. If a string is specified, it will be converted using the
         * specified {@link #config-format}
         * @prp {Date}
         * @accepts {Date|String}
         */
        value : {
            $config : {
                equal : 'date'
            },
            value : null
        },

        /**
         * Time format. Used to set appropriate 12/24 hour format to display.
         * See {@link Core.helper.DateHelper#function-format-static DateHelper} for formatting options.
         * @prp {String}
         */
        format : null,

        /**
         * Max value, which can be a Date or a string. If a string is specified, it will be converted using the
         * specified {@link #config-format}
         * @prp {Date}
         * @accepts {Date|String}
         */
        max : null,

        /**
         * Min value, which can be a Date or a string. If a string is specified, it will be converted using the
         * specified {@link #config-format}
         * @prp {Date}
         * @accepts {Date|String}
         */
        min : null,

        is24Hour : {
            $config : 'lazy',
            value   : null
        },

        /**
         * Initial value, which can be a Date or a string. If a string is specified, it will be converted using the
         * specified {@link #config-format}. Initial value is restored on Escape click
         * @member {Date} initialValue
         * @accepts {Date|String}
         */
        initialValue : null // Not documented as config on purpose, API was that way
    };

    //endregion



    /**
     * Returns `true` if this picker renders a single list of complete times rather than
     * separate hour/minute/second columns. Consulted during configuration, so it also
     * falls back to the raw {@link #config-pickerType} passed in the initial config.
     * @internal
     */
    get isListPicker() {
        const raw = this.initialConfig?.pickerType;

        return (raw != null ? raw : this.pickerType) === 'list';
    }

    /**
     * When configured as a single-list picker, replace the separate hour/minute/second
     * column items with one {@link Core.widget.List} of complete times.
     * @internal
     */
    changeItems(items, oldItems) {
        if (this.isListPicker) {
            items = {
                timeList : {
                    displayField : 'text',
                    itemTpl      : record => record.get('text'),
                    width        : 120
                }
            };
        }

        return super.changeItems(items, oldItems);
    }

    alignTo(...args) {
        const
            { widgetMap } = this;

        this.getConfig('is24Hour');

        if (this.isListPicker) {
            this.syncTimeList();
            this.syncListSelection(this.value);

            return super.alignTo(...args);
        }

        const { minute, second } = this.owner.input;

        // The step count defines the number of minute blocks.
        // Shrink total height to match that if wanted.
        if (this.minimizeHeight) {
            widgetMap.hour.maxHeight = widgetMap.second.maxHeight = widgetMap.minute.height;
        }
        widgetMap.minute[minute ? 'show' : 'hide']();
        widgetMap.second[second ? 'show' : 'hide']();

        return super.alignTo(...args);
    }

    updateIs24Hour(is24Hour) {
        if (this.isListPicker) {
            return;
        }

        this.widgetMap.hour.store.filter(t => is24Hour ? true : t.id < 12);
    }

    updateStep(step) {
        if (!step) {
            step = { magnitude : 5, unit : 'm' };
        }

        if (this.isListPicker) {
            this.syncTimeList();
            return;
        }

        step = DateHelper.as('m', step.magnitude, step.unit);

        const minuteValues = [];

        for (let minutes = 0; minutes < 60; minutes += step) {
            minuteValues.push({
                id   : minutes,
                text : String(100 + minutes).slice(1)
            });
        }
        this.widgetMap.minute.store.data = minuteValues;
    }

    //region Event listeners

    onSelectionChange({ source, selected : [selectedItem] }) {
        const me = this;

        me._isUserAction = source._isUserAction;

        if (me.isListPicker) {
            if (!me.updatingValue && selectedItem) {
                const
                    { owner } = me,
                    time      = new Date(selectedItem.get('time'));

                // Preserve the field's date part when it keeps a full date.
                if (owner?.keepDate && owner.value) {
                    const v = new Date(owner.value);

                    time.setFullYear(v.getFullYear(), v.getMonth(), v.getDate());
                }

                me._isUserAction = true;
                me.triggerTimeChange(time);
            }

            me._isUserAction = false;
            return;
        }

        // Keep UI in sync in case selection was programatic, and not instigated by the UI.
        source.navigator.activeItem = selectedItem;

        // Update our value unless we are here because we are updating the value.
        if (!me.updatingValue) {
            me.owner.input.setSubFieldValue(source.ref, selectedItem.id);
        }
        me._isUserAction = false;
    }

    //endregion

    //region Internal functions

    triggerTimeChange(time) {
        /**
         * Fires when a time is changed.
         * @event timeChange
         * @param {Date} time The selected time.
         */
        this.trigger('timeChange', { time });
    }

    //endregion

    //region Getters / Setters

    updateInitialValue(initialValue) {
        this.value = initialValue;
    }

    changeValue(value) {
        if (value) {
            value = typeof value === 'string' ? DateHelper.parse(value, this.format) : value;
        }
        return value ?? this.dateHelper.getTime(0);
    }

    updateValue(value) {
        const me = this;

        if (me.isListPicker) {
            me.syncTimeList();
            me.syncListSelection(value);

            if (me.isVisible) {
                me.triggerTimeChange(value);
            }

            return;
        }

        const
            {
                hour,
                minute,
                second
            }       = me.widgetMap,
            h       = me.dateHelper.getHours(value),
            hours   = me.is24Hour ? h : h % 12,
            minutes = me.dateHelper.getMinutes(value),
            seconds = me.dateHelper.getSeconds(value);

        me.updatingValue = true;

        // We wrap the value in a Number object so that it is used as the ID of the
        // record to select, not the index. This is because of filtering.
        hour.navigator.activeItem = new Number(hours);
        hour.select(hours, true);
        minute.navigator.activeItem = new Number(minutes);
        minute.select(minutes, true);
        second.navigator.activeItem = new Number(seconds);
        second.select(seconds, true);

        me.updatingValue = false;

        // Re-run the filter to ensure the minutes and seconds are filtered correctly
        minute.store.filter();
        second.store.filter();

        if (me.isVisible) {
            me.triggerTimeChange(value);
        }
    }

    changeMin(min) {
        return typeof min === 'string' ? DateHelper.parse(min, this.format) : min;
    }

    /**
     * Rebuilds the records of the single-list picker from `min`, `max` and `step`, then
     * re-applies the current selection. Called before the picker is shown.
     * @internal
     */
    syncTimeList() {
        const
            me           = this,
            { timeList } = me.widgetMap || {};

        if (!me.isListPicker || !timeList) {
            return;
        }

        const
            { dateHelper } = me,
            stepMinutes    = Math.max(1, dateHelper.as('m', me.step?.magnitude ?? 5, me.step?.unit ?? 'm')),
            format         = me.format || 'HH:mm',
            records        = [];

        let cursor;

        if (me.min) {
            cursor = new Date(me.min);
        }
        else {
            cursor = new Date(me.value || dateHelper.getTime(0));
            cursor.setHours(0, 0, 0, 0);
        }

        const endTime = me.max ? new Date(me.max).getTime() : null;

        // Guard against pathological step/min/max combinations producing an unbounded list.
        while ((endTime == null || cursor.getTime() <= endTime) && records.length < 1000) {
            records.push({
                id   : dateHelper.getHours(cursor) * 60 + dateHelper.getMinutes(cursor),
                text : dateHelper.format(cursor, format),
                time : cursor.getTime()
            });

            cursor = dateHelper.add(cursor, stepMinutes, 'minute');
        }

        timeList.store.data = records;
    }

    /**
     * Selects the single-list record matching the time-of-day of the passed value.
     * @param {Date} value The value to reflect in the list.
     * @internal
     */
    syncListSelection(value) {
        const
            me           = this,
            { timeList } = me.widgetMap || {};

        if (!me.isListPicker || !timeList) {
            return;
        }

        me.updatingValue = true;

        if (value) {
            const id = me.dateHelper.getHours(value) * 60 + me.dateHelper.getMinutes(value);

            timeList.select(id, true);
            timeList.navigator.activeItem = timeList.store.getById(id);
        }
        else {
            timeList.deselectAll?.(true);
        }

        me.updatingValue = false;
    }

    updateMin(min) {
        if (this.isListPicker) {
            // The single list is rebuilt before the picker is shown in alignTo().
            return;
        }

        const
            {
                hour,
                minute,
                second
            }                   = this.widgetMap,
            { owner, is24Hour } = this;

        if (min) {
            const
                { dateHelper } = this,
                minHours       = dateHelper.getHours(min),
                minMinutes     = dateHelper.getMinutes(min),
                minSeconds     = dateHelper.getSeconds(min);

            hour.store.filter({
                id       : 'min-filter',            // no-sanity
                filterBy : ({ id }) => {
                    // Handle minHour:9, but if the field 12 hour and is in the PM,
                    // then 0 to 11 means 12 to 23.
                    if (!is24Hour && dateHelper.getHours(owner.value) >= 12) {
                        id += 12;
                    }
                    return id >= minHours;
                }
            });
            minute.store.filter({
                id       : 'min-filter',            // no-sanity
                // Only filter minutes if the selected hour is the minimum hour
                filterBy : ({ id }) => dateHelper.getHours(owner.value) !== minHours || id >= minMinutes
            });
            second.store.filter({
                id       : 'min-filter',            // no-sanity
                filterBy : ({ id }) => {
                    const { value } = owner;

                    return (dateHelper.getHours(value) * 60 + dateHelper.getMinutes(value) > minHours * 60 + minMinutes) ||
                        id >= minSeconds;
                }
            });
        }
        else {
            hour.store.removeFilter('min-filter');
            minute.store.removeFilter('min-filter');
            second.store.removeFilter('min-filter');
        }
    }

    changeMax(max) {
        return typeof max === 'string' ? DateHelper.parse(max, this.format) : max;
    }

    updateMax(max) {
        if (this.isListPicker) {
            // The single list is rebuilt before the picker is shown in alignTo().
            return;
        }

        const
            {
                hour,
                minute,
                second
            } = this.widgetMap;

        if (max) {
            const
                { dateHelper } = this,
                minHours       = dateHelper.getHours(max),
                minMinutes     = dateHelper.getMinutes(max),
                minSeconds     = dateHelper.getSeconds(max);

            hour.store.filter({
                id       : 'max-filter',            // no-sanity
                filterBy : ({ id }) => id <= minHours
            });
            minute.store.filter({
                id       : 'max-filter',            // no-sanity
                filterBy : ({ id }) => id <= minMinutes
            });
            second.store.filter({
                id       : 'max-filter',            // no-sanity
                filterBy : ({ id }) => id <= minSeconds
            });
        }
        else {
            hour.store.removeFilter('max-filter');
            minute.store.removeFilter('max-filter');
            second.store.removeFilter('max-filter');
        }
    }

    //endregion
}

// Register this widget type with its Factory
TimePicker.initClass();
