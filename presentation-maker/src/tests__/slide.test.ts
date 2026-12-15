import { describe, expect, test } from 'vitest'
import { createPresentation } from '../functions/presentation.js'
import {
	addSlide,
	clearSlideBackground,
	duplicateSlide,
	moveSlide,
	removeSlides,
	setSlideBackgroundColor,
	setSlideBackgroundGradient,
	setSlideBackgroundImage,
} from '../functions/slide.js'
import { checkImmutable } from './checkImmutable.test.js'

describe('Slide', () => {
	test('adds an empty slide', () => {
		const original = createPresentation('Original')
		const result = checkImmutable(original, addSlide)
		expect(result.slides).toHaveLength(2)
		expect(result.slides[0]).toStrictEqual(original.slides[0])
		expect(result.slides[1].objects).toEqual([])
		expect(result.slides[1].id).not.toBe(original.slides[0].id)
	})

	test('removes one slide', () => {
		const original = addSlide(addSlide(createPresentation('Original')))
		const result = checkImmutable(original, p =>
			removeSlides(p, [p.slides[2].id]),
		)
		expect(result.slides).toStrictEqual(original.slides.slice(0, 2))
	})

	test('moves a slide to the middle', () => {
		const original = addSlide(addSlide(createPresentation('Original')))
		const [first, second, third] = original.slides
		const result = checkImmutable(original, p => moveSlide(p, third.id, 1))
		expect(result.slides).toStrictEqual([first, third, second])
	})

	test('duplicates a slide with a new id', () => {
		const original = createPresentation('Original')
		const result = checkImmutable(original, p =>
			duplicateSlide(p, p.slides[0].id),
		)
		expect(result.slides).toHaveLength(2)
		const [first, copy] = result.slides
		expect(copy.id).not.toBe(first.id)
		expect(copy).toStrictEqual({ ...first, id: copy.id })
	})

	test('sets the background color', () => {
		const slide = createPresentation('Original').slides[0]
		const result = checkImmutable(slide, s =>
			setSlideBackgroundColor(s, '#FF00FF'),
		)
		expect(result.background).toStrictEqual({ type: 'color', color: '#FF00FF' })
	})

	test('sets the background image', () => {
		const slide = createPresentation('Original').slides[0]
		const result = checkImmutable(slide, s =>
			setSlideBackgroundImage(s, 'image.png'),
		)
		expect(result.background).toStrictEqual({ type: 'image', url: 'image.png' })
	})

	test('sets the background gradient', () => {
		const slide = createPresentation('Original').slides[0]
		const result = checkImmutable(slide, s =>
			setSlideBackgroundGradient(s, ['blue', 'white'], 45),
		)
		expect(result.background).toStrictEqual({
			type: 'gradient',
			colors: ['blue', 'white'],
			angle: 45,
		})
	})

	test('clears the background', () => {
		const slide = setSlideBackgroundColor(
			createPresentation('Original').slides[0],
			'#FF00FF',
		)
		const result = checkImmutable(slide, clearSlideBackground)
		expect(result.background).toBeUndefined()
	})
})
